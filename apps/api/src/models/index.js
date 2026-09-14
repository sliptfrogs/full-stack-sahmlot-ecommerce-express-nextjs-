import { Brand } from './brand.model.js';
import { Category } from './category.model.js';
import { Order } from './order.model.js';
import { ProductImage } from './product.image.model.js';
import { Reviews } from './product.reviews.model.js';
import { ProductLike } from './productLike.model.js';
import { Product } from './products.model.js';
import { Tag } from './tag.model.js';
import { UserAddress } from './user.address.model.js';
import { User } from './user.model.js';
import { UserProfile } from './user.profile.model.js';
import { Wishlist } from './wishlist.model.js';
import { Favorite } from './favorite.model.js';
import { Payment } from './payment.model.js';
import { OrderItems } from './order.items.model.js';
import { RecentlyViewed } from './recently.viewed.model.js';
import { Cart } from './cart.model.js';
import { CartItems } from './cart.items.model.js';
import { Coupon } from './coupon.model.js';
import { CouponUsage } from './coupon.usages.model.js';
import { Collection } from './collection.model.js';
import { ProductVariant } from './product.variant.model.js';
import { CollabBrand } from './collab.brand.model.js';
import { NavigationMenu } from './navigation.menu.model.js';
import { ChatChannel } from './chat.channel.model.js';
import { ChatChannelMember } from './chat.channel.member.model.js';
import { ChatMessage } from './chat.message.model.js';
import { ChatMessageReaction } from './chat.message.reaction.model.js';
import { ChatMessageAttachment } from './chat.message.attachment.model.js';
import { ChatReadReceipt } from './chat.read.receipt.model.js';

/*
|--------------------------------------------------------------------------
| User relationships
|--------------------------------------------------------------------------
*/

User.hasOne(UserProfile, {
  foreignKey: 'user_id',
  as: 'profile',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

UserProfile.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
});

User.hasOne(UserAddress, {
  foreignKey: 'user_id',
  as: 'address',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

UserAddress.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
});

User.hasMany(Reviews, {
  foreignKey: 'user_id',
  as: 'reviews',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

Reviews.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
});

User.hasMany(Order, {
  foreignKey: 'user_id',
  as: 'orders',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

Order.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
});

/*
|--------------------------------------------------------------------------
| Category, Brand and Collection relationships
|--------------------------------------------------------------------------
*/

Category.hasMany(Product, {
  foreignKey: 'category_id',
  as: 'products',
  onDelete: 'SET NULL',
  onUpdate: 'CASCADE',
});

Category.hasMany(Category, {
  foreignKey: 'parent_id',
  as: 'children',
  onDelete: 'RESTRICT',
  onUpdate: 'CASCADE',
});

Category.belongsTo(Category, {
  foreignKey: 'parent_id',
  as: 'parent',
});

Product.belongsTo(Category, {
  foreignKey: 'category_id',
  as: 'category',
});

Brand.hasMany(Product, {
  foreignKey: 'brand_id',
  as: 'products',
  onDelete: 'SET NULL',
  onUpdate: 'CASCADE',
});

Product.belongsTo(Brand, {
  foreignKey: 'brand_id',
  as: 'brand',
});

Collection.hasMany(Product, {
  foreignKey: 'collection_id',
  as: 'products',
  onDelete: 'SET NULL',
  onUpdate: 'CASCADE',
});

Product.belongsTo(Collection, {
  foreignKey: 'collection_id',
  as: 'collection',
});

/*
|--------------------------------------------------------------------------
| Product relationships
|--------------------------------------------------------------------------
*/

Product.belongsToMany(Tag, {
  through: 'ProductTags',
  foreignKey: 'product_id',
  otherKey: 'tag_id',
  as: 'tags',
});

Tag.belongsToMany(Product, {
  through: 'ProductTags',
  foreignKey: 'tag_id',
  otherKey: 'product_id',
  as: 'products',
});

Product.hasMany(Reviews, {
  foreignKey: 'product_id',
  as: 'reviews',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

Reviews.belongsTo(Product, {
  foreignKey: 'product_id',
  as: 'product',
});

Product.hasMany(ProductImage, {
  foreignKey: 'product_id',
  as: 'images',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

ProductImage.belongsTo(Product, {
  foreignKey: 'product_id',
  as: 'product',
});

User.hasMany(Product, {
  foreignKey: 'created_by',
  as: 'createdProducts',
});

Product.belongsTo(User, {
  foreignKey: 'created_by',
  as: 'creator',
});

Product.hasMany(ProductVariant, {
  foreignKey: 'product_id',
  as: 'variants',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

ProductVariant.belongsTo(Product, {
  foreignKey: 'product_id',
  as: 'product',
});

/*
|--------------------------------------------------------------------------
| Wishlist, like and favorite relationships
|--------------------------------------------------------------------------
*/

User.belongsToMany(Product, {
  through: Wishlist,
  foreignKey: 'user_id',
  otherKey: 'product_id',
  as: 'wishlistProducts',
});

Product.belongsToMany(User, {
  through: Wishlist,
  foreignKey: 'product_id',
  otherKey: 'user_id',
  as: 'wishlistedByUsers',
});

User.belongsToMany(Product, {
  through: ProductLike,
  foreignKey: 'user_id',
  otherKey: 'product_id',
  as: 'likedProducts',
});

Product.belongsToMany(User, {
  through: ProductLike,
  foreignKey: 'product_id',
  otherKey: 'user_id',
  as: 'usersWhoLiked',
});

User.belongsToMany(Product, {
  through: Favorite,
  foreignKey: 'user_id',
  otherKey: 'product_id',
  as: 'favoriteProducts',
});

Product.belongsToMany(User, {
  through: Favorite,
  foreignKey: 'product_id',
  otherKey: 'user_id',
  as: 'usersWhoFavorited',
});

/*
|--------------------------------------------------------------------------
| Order and OrderItems relationships
|--------------------------------------------------------------------------
*/

Order.hasMany(OrderItems, {
  foreignKey: 'order_id',
  as: 'items',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

OrderItems.belongsTo(Order, {
  foreignKey: 'order_id',
  as: 'order',
});

Product.hasMany(OrderItems, {
  foreignKey: 'product_id',
  as: 'orderItems',
  onDelete: 'RESTRICT',
  onUpdate: 'CASCADE',
});

OrderItems.belongsTo(Product, {
  foreignKey: 'product_id',
  as: 'product',
});

ProductVariant.hasMany(OrderItems, {
  foreignKey: 'variant_id',
  as: 'orderItems',
  onDelete: 'SET NULL',
  onUpdate: 'CASCADE',
});

OrderItems.belongsTo(ProductVariant, {
  foreignKey: 'variant_id',
  as: 'variant',
});

/*
|--------------------------------------------------------------------------
| Optional many-to-many Order ↔ Product relationship
|--------------------------------------------------------------------------
|
| Keep this only if you use order.getOrderProducts() or include
| "orderProducts". It uses the same OrderItems model.
|
*/

Order.belongsToMany(Product, {
  through: OrderItems,
  foreignKey: 'order_id',
  otherKey: 'product_id',
  as: 'orderProducts',
});

Product.belongsToMany(Order, {
  through: OrderItems,
  foreignKey: 'product_id',
  otherKey: 'order_id',
  as: 'productOrders',
});

/*
|--------------------------------------------------------------------------
| Order and Payment relationships
|--------------------------------------------------------------------------
|
| Payment.order_id stores the foreign key.
| One order has one payment record.
|
*/

Order.hasOne(Payment, {
  foreignKey: 'order_id',
  as: 'payment',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

Payment.belongsTo(Order, {
  foreignKey: 'order_id',
  as: 'order',
});

/*
|--------------------------------------------------------------------------
| Fake bank account and Payment relationships
|--------------------------------------------------------------------------
|
| bank_id must be nullable in Payment because Stripe payments do not use a
| fake bank account.
|
*/

/*
|--------------------------------------------------------------------------
| Recently viewed relationships
|--------------------------------------------------------------------------
*/

User.belongsToMany(Product, {
  through: RecentlyViewed,
  foreignKey: 'user_id',
  otherKey: 'product_id',
  as: 'recentlyViewedProducts',
});

Product.belongsToMany(User, {
  through: RecentlyViewed,
  foreignKey: 'product_id',
  otherKey: 'user_id',
  as: 'usersWhoViewed',
});

/*
|--------------------------------------------------------------------------
| Cart relationships
|--------------------------------------------------------------------------
*/

User.hasOne(Cart, {
  foreignKey: 'user_id',
  as: 'cart',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

Cart.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
});

Cart.hasMany(CartItems, {
  foreignKey: 'cart_id',
  as: 'items',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

CartItems.belongsTo(Cart, {
  foreignKey: 'cart_id',
  as: 'cart',
});

Product.hasMany(CartItems, {
  foreignKey: 'product_id',
  as: 'cartItems',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

CartItems.belongsTo(Product, {
  foreignKey: 'product_id',
  as: 'product',
});

ProductVariant.hasMany(CartItems, {
  foreignKey: 'variant_id',
  as: 'cartItems',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

CartItems.belongsTo(ProductVariant, {
  foreignKey: 'variant_id',
  as: 'variant',
});

/*
|--------------------------------------------------------------------------
| Optional Cart ↔ Product many-to-many relationship
|--------------------------------------------------------------------------
*/

Product.belongsToMany(Cart, {
  through: CartItems,
  foreignKey: 'product_id',
  otherKey: 'cart_id',
  as: 'cartsContainingProduct',
});

Cart.belongsToMany(Product, {
  through: CartItems,
  foreignKey: 'cart_id',
  otherKey: 'product_id',
  as: 'productsInCart',
});

/*
|--------------------------------------------------------------------------
| Coupon relationships
|--------------------------------------------------------------------------
*/

Coupon.hasMany(Order, {
  foreignKey: 'coupon_id',
  as: 'orders',
  onDelete: 'SET NULL',
  onUpdate: 'CASCADE',
});

Order.belongsTo(Coupon, {
  foreignKey: 'coupon_id',
  as: 'coupon',
});

User.belongsToMany(Coupon, {
  through: CouponUsage,
  foreignKey: 'user_id',
  otherKey: 'coupon_id',
  as: 'userCoupons',
});

Coupon.belongsToMany(User, {
  through: CouponUsage,
  foreignKey: 'coupon_id',
  otherKey: 'user_id',
  as: 'couponUsers',
});

NavigationMenu.hasMany(NavigationMenu, {
  foreignKey: 'parent_id',
  as: 'children',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

NavigationMenu.belongsTo(NavigationMenu, {
  foreignKey: 'parent_id',
  as: 'parent',
});

/* --------------------------------------------------------------------------
 | Chat relationships
 | -------------------------------------------------------------------------- */

User.hasMany(ChatChannelMember, {
  foreignKey: 'user_id',
  as: 'chatMemberships',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

ChatChannelMember.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
});

User.hasMany(ChatMessage, {
  foreignKey: 'sender_id',
  as: 'chatMessages',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

ChatMessage.belongsTo(User, {
  foreignKey: 'sender_id',
  as: 'sender',
});

ChatChannel.hasMany(ChatChannelMember, {
  foreignKey: 'channel_id',
  as: 'memberships',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

ChatChannelMember.belongsTo(ChatChannel, {
  foreignKey: 'channel_id',
  as: 'channel',
});

ChatChannel.hasMany(ChatMessage, {
  foreignKey: 'channel_id',
  as: 'messages',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

ChatMessage.belongsTo(ChatChannel, {
  foreignKey: 'channel_id',
  as: 'channel',
});

ChatMessage.hasMany(ChatMessage, {
  foreignKey: 'parent_message_id',
  as: 'replies',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

ChatMessage.belongsTo(ChatMessage, {
  foreignKey: 'parent_message_id',
  as: 'parentMessage',
});

ChatMessage.hasMany(ChatMessageReaction, {
  foreignKey: 'message_id',
  as: 'reactions',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

ChatMessageReaction.belongsTo(ChatMessage, {
  foreignKey: 'message_id',
  as: 'message',
});

ChatMessageReaction.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
});

ChatMessage.hasMany(ChatMessageAttachment, {
  foreignKey: 'message_id',
  as: 'attachments',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

ChatMessageAttachment.belongsTo(ChatMessage, {
  foreignKey: 'message_id',
  as: 'message',
});

ChatChannel.belongsTo(User, {
  foreignKey: 'created_by',
  as: 'creator',
});

User.belongsToMany(ChatChannel, {
  through: ChatChannelMember,
  foreignKey: 'user_id',
  otherKey: 'channel_id',
  as: 'chatChannels',
});

ChatChannel.belongsToMany(User, {
  through: ChatChannelMember,
  foreignKey: 'channel_id',
  otherKey: 'user_id',
  as: 'members',
});

ChatReadReceipt.belongsTo(ChatChannel, {
  foreignKey: 'channel_id',
  as: 'channel',
});

ChatReadReceipt.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
});

ChatReadReceipt.belongsTo(ChatMessage, {
  foreignKey: 'message_id',
  as: 'message',
});

export {
  User,
  UserProfile,
  UserAddress,
  Category,
  Brand,
  Product,
  Tag,
  ProductImage,
  ProductVariant,
  Reviews,
  Order,
  OrderItems,
  Payment,
  ProductLike,
  Wishlist,
  Favorite,
  RecentlyViewed,
  Cart,
  CartItems,
  Coupon,
  CouponUsage,
  Collection,
  CollabBrand,
  NavigationMenu,
  ChatChannel,
  ChatChannelMember,
  ChatMessage,
  ChatMessageReaction,
  ChatMessageAttachment,
  ChatReadReceipt,
};
