import { Op } from 'sequelize';
import { sequelize } from '../config/SequelizeORM.js';
import { ApiError } from '../utils/ApiError.util.js';
import {
  ChatChannel,
  ChatChannelMember,
  ChatMessage,
  ChatMessageReaction,
  ChatMessageAttachment,
  ChatReadReceipt,
  User,
  UserProfile,
} from '../models/index.js';

const PAGE_SIZE = 40;
const senderInc = {
  model: User,
  as: 'sender',
  attributes: ['id', 'email'],
  include: [
    {
      model: UserProfile,
      as: 'profile',
      attributes: ['first_name', 'last_name', 'avatar_url'],
      required: false,
    },
  ],
};

export const getOrCreateDmChannel = async (a, b) => {
  const t = await sequelize.transaction();
  try {
    const slug = [a, b].sort((x, y) => x - y).join('_dm_');
    let channel = await ChatChannel.findOne({
      where: { type: 'DM', slug },
      transaction: t,
    });
    let created = false;
    if (!channel) {
      channel = await ChatChannel.create(
        { type: 'DM', slug, created_by: Math.min(a, b) },
        { transaction: t },
      );
      await ChatChannelMember.bulkCreate(
        [
          { channel_id: channel.id, user_id: a, role: 'MEMBER' },
          { channel_id: channel.id, user_id: b, role: 'MEMBER' },
        ],
        { transaction: t },
      );
      created = true;
    }
    await t.commit();
    return { channel, created };
  } catch (e) {
    await t.rollback();
    throw new ApiError(e.message, e.statusCode || 500);
  }
};

export const createChannelService = async (creatorId, body) => {
  const t = await sequelize.transaction();
  try {
    const {
      name,
      description,
      type = 'CHANNEL',
      is_private = false,
      member_ids = [],
    } = body;
    if (!name) throw new ApiError('Channel name is required', 400);
    const channel = await ChatChannel.create(
      {
        name: name.trim(),
        description: description?.trim() || null,
        type,
        is_private,
        created_by: creatorId,
        slug: null,
      },
      { transaction: t },
    );
    const uniq = [
      ...new Set([creatorId, ...member_ids.map(Number).filter(Boolean)]),
    ];
    await ChatChannelMember.bulkCreate(
      uniq.map((uid) => ({
        channel_id: channel.id,
        user_id: uid,
        role: uid === creatorId ? 'OWNER' : 'MEMBER',
      })),
      { transaction: t },
    );
    await t.commit();
    return channel;
  } catch (e) {
    await t.rollback();
    throw new ApiError(e.message, e.statusCode || 500);
  }
};

export const getMyChannelsService = async (userId) => {
  try {
    const memberships = await ChatChannelMember.findAll({
      where: { user_id: userId },
      include: [
        {
          model: ChatChannel,
          as: 'channel',
          where: { is_archived: false },
          include: [
            {
              model: User,
              as: 'members',
              attributes: ['id', 'email'],
              through: {
                attributes: ['role', 'last_read_at', 'is_muted', 'is_pinned'],
              },
              include: [
                {
                  model: UserProfile,
                  as: 'profile',
                  attributes: ['first_name', 'last_name', 'avatar_url'],
                  required: false,
                },
              ],
            },
          ],
        },
      ],
      order: [['joined_at', 'DESC']],
    });
    const result = await Promise.all(
      memberships.map(async (m) => {
        const ch = m.channel.toJSON();
        const lastMessage = await ChatMessage.findOne({
          where: { channel_id: ch.id, is_deleted: false },
          order: [['created_at', 'DESC']],
          include: [senderInc],
        });
        const lastReadAt = m.last_read_at;
        const unread = lastReadAt
          ? await ChatMessage.count({
              where: {
                channel_id: ch.id,
                sender_id: { [Op.ne]: userId },
                is_deleted: false,
                created_at: { [Op.gt]: lastReadAt },
              },
            })
          : await ChatMessage.count({
              where: {
                channel_id: ch.id,
                sender_id: { [Op.ne]: userId },
                is_deleted: false,
              },
            });
        return {
          ...ch,
          membership: {
            role: m.role,
            last_read_at: m.last_read_at,
            is_muted: m.is_muted,
            is_pinned: m.is_pinned,
          },
          last_message: lastMessage,
          unread_count: unread,
        };
      }),
    );
    ``;
    return result;
  } catch (e) {
    throw new ApiError(e.message, e.statusCode || 500);
  }
};

export const getChannelService = async (channelId, userId) => {
  try {
    const mem = await ChatChannelMember.findOne({
      where: { channel_id: channelId, user_id: userId },
    });
    if (!mem) throw new ApiError('Channel not found or access denied', 404);
    const ch = await ChatChannel.findByPk(channelId, {
      include: [
        {
          model: User,
          as: 'members',
          attributes: ['id', 'email'],
          through: {
            attributes: ['role', 'last_read_at', 'is_muted', 'is_pinned'],
          },
          include: [
            {
              model: UserProfile,
              as: 'profile',
              attributes: ['first_name', 'last_name', 'avatar_url'],
              required: false,
            },
          ],
        },
      ],
    });
    if (!ch) throw new ApiError('Channel not found', 404);
    return ch;
  } catch (e) {
    throw new ApiError(e.message, e.statusCode || 500);
  }
};

export const addChannelMemberService = async (
  channelId,
  requesterId,
  targetUserId,
) => {
  try {
    const req = await ChatChannelMember.findOne({
      where: { channel_id: channelId, user_id: requesterId },
    });
    if (!req || !['OWNER', 'ADMIN'].includes(req.role))
      throw new ApiError('Insufficient permissions', 403);
    const [member, created] = await ChatChannelMember.findOrCreate({
      where: { channel_id: channelId, user_id: targetUserId },
      defaults: { role: 'MEMBER' },
    });
    return { member, created };
  } catch (e) {
    throw new ApiError(e.message, e.statusCode || 500);
  }
};

export const removeChannelMemberService = async (
  channelId,
  requesterId,
  targetUserId,
) => {
  try {
    const req = await ChatChannelMember.findOne({
      where: { channel_id: channelId, user_id: requesterId },
    });
    const isSelf = requesterId === targetUserId;
    const isAdmin = req && ['OWNER', 'ADMIN'].includes(req.role);
    if (!isSelf && !isAdmin)
      throw new ApiError('Insufficient permissions', 403);
    await ChatChannelMember.destroy({
      where: { channel_id: channelId, user_id: targetUserId },
    });
  } catch (e) {
    throw new ApiError(e.message, e.statusCode || 500);
  }
};

export const sendMessageService = async ({
  channelId,
  senderId,
  body,
  parentMessageId = null,
  attachments = [],
  type = 'TEXT',
}) => {
  const t = await sequelize.transaction();
  try {
    const mem = await ChatChannelMember.findOne({
      where: { channel_id: channelId, user_id: senderId },
    });
    if (!mem) throw new ApiError('Not a channel member', 403);
    const msg = await ChatMessage.create(
      {
        channel_id: channelId,
        sender_id: senderId,
        body: body?.trim() || null,
        parent_message_id: parentMessageId || null,
        type,
      },
      { transaction: t },
    );
    if (attachments.length > 0)
      await ChatMessageAttachment.bulkCreate(
        attachments.map((a) => ({ message_id: msg.id, ...a })),
        { transaction: t },
      );
    await t.commit();
    const full = await ChatMessage.findByPk(msg.id, {
      include: [
        senderInc,
        { model: ChatMessageAttachment, as: 'attachments' },
        {
          model: ChatMessageReaction,
          as: 'reactions',
          include: [{ model: User, as: 'user', attributes: ['id', 'email'] }],
        },
        { model: ChatMessage, as: 'parentMessage', include: [senderInc] },
      ],
    });
    return full;
  } catch (e) {
    await t.rollback();
    throw new ApiError(e.message, e.statusCode || 500);
  }
};

export const getMessagesService = async (
  channelId,
  userId,
  { before, limit = PAGE_SIZE } = {},
) => {
  try {
    const mem = await ChatChannelMember.findOne({
      where: { channel_id: channelId, user_id: userId },
    });
    if (!mem) throw new ApiError('Not a channel member', 403);
    const where = {
      channel_id: channelId,
      is_deleted: false,
      parent_message_id: null,
    };
    if (before) where.id = { [Op.lt]: Number(before) };
    const messages = await ChatMessage.findAll({
      where,
      order: [['id', 'DESC']],
      limit: Math.min(limit, 100),
      include: [
        senderInc,
        { model: ChatMessageAttachment, as: 'attachments' },
        {
          model: ChatMessageReaction,
          as: 'reactions',
          include: [{ model: User, as: 'user', attributes: ['id', 'email'] }],
        },
      ],
    });
    return messages.reverse();
  } catch (e) {
    throw new ApiError(e.message, e.statusCode || 500);
  }
};

export const getThreadService = async (channelId, parentMessageId, userId) => {
  try {
    const mem = await ChatChannelMember.findOne({
      where: { channel_id: channelId, user_id: userId },
    });
    if (!mem) throw new ApiError('Not a channel member', 403);
    const messages = await ChatMessage.findAll({
      where: { parent_message_id: parentMessageId, is_deleted: false },
      order: [['created_at', 'ASC']],
      include: [
        senderInc,
        { model: ChatMessageAttachment, as: 'attachments' },
        {
          model: ChatMessageReaction,
          as: 'reactions',
          include: [{ model: User, as: 'user', attributes: ['id', 'email'] }],
        },
      ],
    });
    return messages;
  } catch (e) {
    throw new ApiError(e.message, e.statusCode || 500);
  }
};

export const editMessageService = async (messageId, userId, newBody) => {
  try {
    const m = await ChatMessage.findByPk(messageId);
    if (!m) throw new ApiError('Message not found', 404);
    if (m.sender_id !== userId)
      throw new ApiError("Cannot edit another user's message", 403);
    if (m.is_deleted) throw new ApiError('Cannot edit a deleted message', 400);
    await m.update({
      body: newBody.trim(),
      is_edited: true,
      edited_at: new Date(),
    });
    const updated = await ChatMessage.findByPk(messageId, {
      include: [senderInc, { model: ChatMessageAttachment, as: 'attachments' }],
    });
    return updated;
  } catch (e) {
    throw new ApiError(e.message, e.statusCode || 500);
  }
};

export const deleteMessageService = async (messageId, userId) => {
  try {
    const m = await ChatMessage.findByPk(messageId);
    if (!m) throw new ApiError('Message not found', 404);
    if (m.sender_id !== userId)
      throw new ApiError("Cannot delete another user's message", 403);
    await m.update({ is_deleted: true, body: null, deleted_at: new Date() });
    return m;
  } catch (e) {
    throw new ApiError(e.message, e.statusCode || 500);
  }
};

export const toggleReactionService = async (messageId, userId, emoji) => {
  try {
    const msg = await ChatMessage.findByPk(messageId);
    if (!msg) throw new ApiError('Message not found', 404);
    const existing = await ChatMessageReaction.findOne({
      where: { message_id: messageId, user_id: userId, emoji },
    });
    let action;
    if (existing) {
      await existing.destroy();
      action = 'removed';
    } else {
      await ChatMessageReaction.create({
        message_id: messageId,
        user_id: userId,
        emoji,
      });
      action = 'added';
    }
    const reactions = await ChatMessageReaction.findAll({
      where: { message_id: messageId },
      include: [{ model: User, as: 'user', attributes: ['id', 'email'] }],
    });
    return { action, reactions, messageId };
  } catch (e) {
    throw new ApiError(e.message, e.statusCode || 500);
  }
};

export const markAsReadService = async (channelId, userId, messageId) => {
  try {
    await ChatChannelMember.update(
      { last_read_message_id: messageId, last_read_at: new Date() },
      { where: { channel_id: channelId, user_id: userId } },
    );
    await ChatReadReceipt.findOrCreate({
      where: { channel_id: channelId, user_id: userId, message_id: messageId },
      defaults: { read_at: new Date() },
    });
    return { channelId, userId, messageId };
  } catch (e) {
    throw new ApiError(e.message, e.statusCode || 500);
  }
};

export const searchMessagesService = async (userId, query, channelId) => {
  try {
    const memberChannels = await ChatChannelMember.findAll({
      where: { user_id: userId },
      attributes: ['channel_id'],
    });
    const allowed = memberChannels.map((m) => m.channel_id);
    if (allowed.length === 0) return [];
    const where = {
      channel_id: { [Op.in]: allowed },
      is_deleted: false,
      body: { [Op.iLike]: `%${query}%` },
    };
    if (channelId) {
      if (!allowed.includes(Number(channelId)))
        throw new ApiError('Access denied', 403);
      where.channel_id = channelId;
    }
    const messages = await ChatMessage.findAll({
      where,
      order: [['created_at', 'DESC']],
      limit: 50,
      include: [
        senderInc,
        {
          model: ChatChannel,
          as: 'channel',
          attributes: ['id', 'name', 'type', 'slug'],
        },
      ],
    });
    return messages;
  } catch (e) {
    throw new ApiError(e.message, e.statusCode || 500);
  }
};

export const getUsersForChatService = async (userId) => {
  try {
    const users = await User.findAll({
      where: { id: { [Op.ne]: userId }, isActive: true },
      attributes: ['id', 'email', 'role'],
      include: [
        {
          model: UserProfile,
          as: 'profile',
          attributes: ['first_name', 'last_name', 'avatar_url'],
          required: false,
        },
      ],
      order: [['id', 'ASC']],
    });
    return users;
  } catch (e) {
    throw new ApiError(e.message, e.statusCode || 500);
  }
};
