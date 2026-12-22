import type { FastifyReply, FastifyRequest } from 'fastify';
import {
  assertAdmin,
  getAdminGeometry,
  getAdminOverview,
  getAdminSettings,
  updateAdminSettings,
} from '../models/index.js';

export async function getAdminOverviewController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    await assertAdmin(request.headers.authorization);
    return reply.send(await getAdminOverview());
  } catch (error) {
    return reply.code(401).send({
      message: error instanceof Error ? error.message : 'Không thể tải tổng quan.',
    });
  }
}

export async function getAdminGeometryController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    await assertAdmin(request.headers.authorization);
    return reply.send(await getAdminGeometry());
  } catch (error) {
    return reply.code(401).send({
      message:
        error instanceof Error ? error.message : 'Không thể tải geometry projects.',
    });
  }
}

export async function getAdminSettingsController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    await assertAdmin(request.headers.authorization);
    return reply.send(await getAdminSettings());
  } catch (error) {
    return reply.code(401).send({
      message: error instanceof Error ? error.message : 'Không thể tải settings.',
    });
  }
}

export async function updateAdminSettingsController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    await assertAdmin(request.headers.authorization);
    return reply.send(
      await updateAdminSettings((request.body ?? {}) as Record<string, unknown>),
    );
  } catch (error) {
    return reply.code(401).send({
      message:
        error instanceof Error ? error.message : 'Không thể cập nhật settings.',
    });
  }
}
