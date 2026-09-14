import stripe from '../config/stripe.config.js';
import { Order } from '../models/order.model.js';
import { Payment } from '../models/payment.model.js';
import { OrderItems } from '../models/order.items.model.js';
import { ProductVariant } from '../models/product.variant.model.js';
import { sequelize } from '../config/SequelizeORM.js';

export const handleStripeWebhook = async (req, res) => {
  const signature = req.headers['stripe-signature'];

  if (!signature) {
    return res.status(400).send('Missing Stripe-Signature header');
  }

  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET,
    );
  } catch (error) {
    console.error('Stripe webhook verification failed:', error.message);
    return res
      .status(400)
      .send(`Webhook verification failed: ${error.message}`);
  }

  try {
    switch (event.type) {
      /*
       * Fired when the Checkout Session is completed and payment is confirmed.
       * This is the main event used to fulfill orders.
       */
      case 'checkout.session.completed': {
        const session = event.data.object;

        console.log('Stripe Checkout completed:', {
          sessionId: session.id,
          paymentStatus: session.payment_status,
          orderId: session.metadata?.order_id,
          paymentId: session.metadata?.payment_id,
          amountTotal: session.amount_total,
          currency: session.currency,
          paymentIntentId: session.payment_intent,
        });

        // Only fulfill if the session is actually paid
        if (session.payment_status !== 'paid') {
          console.warn(
            `Session ${session.id} completed but payment_status is not "paid": ${session.payment_status}`,
          );
          break;
        }

        const orderId = session.metadata?.order_id;
        const paymentId = session.metadata?.payment_id;

        if (!orderId) {
          console.error(
            'Missing order_id in Stripe session metadata:',
            session.id,
          );
          break;
        }

        // Update the Order status to PAID
        const order = await Order.findByPk(orderId, {
          include: [{ model: OrderItems, as: 'items' }]
        });

        if (!order) {
          console.error(`Order ${orderId} not found in DB`);
          break;
        }

        if (order.status !== 'PAID') {
          const t = await sequelize.transaction();
          try {
            await order.update({ status: 'PAID' }, { transaction: t });
            console.log(`✅ Order ${orderId} marked as PAID`);

            // Deduct stock safely
            if (order.items && order.items.length > 0) {
              for (const item of order.items) {
                if (item.variant_id) {
                  const variant = await ProductVariant.findByPk(item.variant_id, {
                    transaction: t,
                    lock: t.LOCK.UPDATE,
                  });
                  if (variant) {
                    await variant.update({
                      stock_quantity: Math.max(0, variant.stock_quantity - item.quantity)
                    }, { transaction: t });
                  }
                }
              }
            }

            await t.commit();
          } catch (err) {
            await t.rollback();
            console.error(`❌ Failed to process Order ${orderId} transaction:`, err);
            break;
          }
        } else {
          console.log(`Order ${orderId} was already PAID — skipping duplicate`);
        }

        // Update the Payment record
        if (paymentId) {
          const payment = await Payment.findByPk(paymentId);

          if (payment && payment.status !== 'PAID') {
            await payment.update({
              status: 'PAID',
              stripe_payment_intent_id: session.payment_intent || null,
              paid_at: new Date(),
            });
            console.log(`✅ Payment ${paymentId} marked as PAID`);
          }
        } else {
          // Fallback: find payment by stripe_session_id
          const payment = await Payment.findOne({
            where: { stripe_session_id: session.id },
          });

          if (payment && payment.status !== 'PAID') {
            await payment.update({
              status: 'PAID',
              stripe_payment_intent_id: session.payment_intent || null,
              paid_at: new Date(),
            });
            console.log(`✅ Payment (session: ${session.id}) marked as PAID`);
          }
        }

        break;
      }

      /*
       * Fired when a Checkout Session expires (15 or 30 min timeout).
       * Mark the payment as EXPIRED and the order as FAILED.
       */
      case 'checkout.session.expired': {
        const session = event.data.object;

        console.log('Stripe Checkout expired:', {
          sessionId: session.id,
          orderId: session.metadata?.order_id,
        });

        const orderId = session.metadata?.order_id;

        if (orderId) {
          const order = await Order.findByPk(orderId);

          if (order && order.status === 'PENDING') {
            await order.update({ status: 'FAILED' });
            console.log(
              `Order ${orderId} marked as FAILED due to session expiry`,
            );
          }
        }

        // Mark payment as EXPIRED using session ID
        const payment = await Payment.findOne({
          where: { stripe_session_id: session.id },
        });

        if (payment && payment.status === 'PENDING') {
          await payment.update({ status: 'EXPIRED' });
          console.log(`Payment for session ${session.id} marked as EXPIRED`);
        }

        break;
      }

      /*
       * Fired when a PaymentIntent fails (e.g., card declined).
       */
      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object;

        console.log('Stripe payment failed:', {
          paymentIntentId: paymentIntent.id,
          message:
            paymentIntent.last_payment_error?.message ??
            'Unknown payment error',
        });

        // Find the payment record by payment_intent_id
        const payment = await Payment.findOne({
          where: { stripe_payment_intent_id: paymentIntent.id },
        });

        if (payment && payment.status === 'PENDING') {
          await payment.update({ status: 'FAILED' });

          // Also mark the linked order as FAILED
          const order = await Order.findByPk(payment.order_id);
          if (order && order.status === 'PENDING') {
            await order.update({ status: 'FAILED' });
            console.log(`Order ${order.id} marked as FAILED`);
          }
        }

        break;
      }

      /*
       * Fired when a PaymentIntent succeeds.
       */
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object;

        console.log('Stripe PaymentIntent succeeded:', {
          paymentIntentId: paymentIntent.id,
          amount: paymentIntent.amount,
          currency: paymentIntent.currency,
        });

        // The checkout.session.completed event is more reliable for order fulfillment,
        // but we update here as a safety net if the payment record isn't already PAID.
        const payment = await Payment.findOne({
          where: { stripe_payment_intent_id: paymentIntent.id },
        });

        if (payment && payment.status === 'PENDING') {
          await payment.update({
            status: 'PAID',
            paid_at: new Date(),
          });
          console.log(
            `Payment (intent: ${paymentIntent.id}) marked as PAID via payment_intent.succeeded`,
          );
        }

        break;
      }

      /*
       * Fired when a refund is created via Stripe dashboard or API.
       */
      case 'charge.refunded': {
        const charge = event.data.object;

        console.log('Stripe charge refunded:', {
          chargeId: charge.id,
          paymentIntentId: charge.payment_intent,
          amountRefunded: charge.amount_refunded,
        });

        const payment = await Payment.findOne({
          where: { stripe_payment_intent_id: charge.payment_intent },
        });

        if (payment) {
          await payment.update({ status: 'REFUNDED' });

          const order = await Order.findByPk(payment.order_id);
          if (order) {
            await order.update({ status: 'CANCELLED' });
            console.log(`Order ${order.id} marked as CANCELLED after refund`);
          }
        }

        break;
      }

      default:
        console.log(`Unhandled Stripe event: ${event.type}`);
    }

    return res.sendStatus(200);
  } catch (error) {
    console.error('Stripe webhook processing failed:', error);
    return res.status(500).send('Webhook processing failed');
  }
};
