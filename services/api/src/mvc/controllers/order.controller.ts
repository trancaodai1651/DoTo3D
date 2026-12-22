import type { FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';
import { OrderStatusSchema } from '@hometown/types';
import {
  assertAdmin,
  createOrder,
  getOrder,
  listOrders,
  updateOrderStatus,
} from '../models/index.js';

export async function createOrderController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const order = await createOrder(request.body);
    return reply.code(201).send(order);
  } catch (error) {
    if (error instanceof ZodError) {
      return reply.code(400).send({
        message: 'Dữ liệu đơn hàng không hợp lệ.',
        issues: error.issues,
      });
    }
    return reply.code(400).send({
      message: error instanceof Error ? error.message : 'Đơn hàng chưa được tạo.',
    });
  }
}

export async function getOrderController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const { id } = request.params as { id: string };
    const order = await getOrder(id);
    if (!order) {
      return reply.code(404).send({ message: 'Không tìm thấy đơn hàng.' });
    }
    return reply.send(order);
  } catch (error) {
    return reply.code(500).send({
      message: error instanceof Error ? error.message : 'Không thể tải đơn hàng.',
    });
  }
}

export async function listAdminOrdersController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    await assertAdmin(request.headers.authorization);
    return reply.send(await listOrders());
  } catch (error) {
    return reply.code(401).send({
      message: error instanceof Error ? error.message : 'Không thể tải đơn hàng.',
    });
  }
}

export async function updateAdminOrderStatusController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    await assertAdmin(request.headers.authorization);
    const body = request.body as { status?: unknown };
    const status = OrderStatusSchema.parse(body?.status);
    const { id } = request.params as { id: string };
    return reply.send(await updateOrderStatus(id, status));
  } catch (error) {
    if (error instanceof ZodError) {
      return reply.code(400).send({
        message: 'Trạng thái đơn hàng không hợp lệ.',
        issues: error.issues,
      });
    }
    return reply.code(400).send({
      message:
        error instanceof Error ? error.message : 'Không thể cập nhật đơn hàng.',
    });
  }
}
