import { useCallback, useEffect, useMemo, useState } from 'react';
import { getDesktopInvoke } from '../../lib/downloadFile';
import {
  makerworldRequest,
  parseChinaUrl,
  plainText,
  safeLink,
  type Model,
  type Stats,
} from '../../pages/makerworld/client';

function extractRecords(value: unknown): Record<string, unknown>[] {
  return Array.isArray(value)
    ? value.filter(
        (item): item is Record<string, unknown> =>
          Boolean(item) && typeof item === 'object',
      )
    : [];
}

export function useMakerworldController() {
  const desktop = useMemo(() => Boolean(getDesktopInvoke()), []);
  const [url, setUrl] = useState('');
  const [token, setToken] = useState('');
  const [personal, setPersonal] = useState(false);
  const [stats, setStats] = useState<Stats>();
  const [statsError, setStatsError] = useState('');
  const [model, setModel] = useState<Model>();
  const [profileId, setProfileId] = useState<number>();
  const [preview, setPreview] = useState(true);
  const [tab, setTab] = useState(0);
  const [busy, setBusy] = useState<'resolve' | 'download'>();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    let active = true;
    const refresh = () =>
      makerworldRequest<Stats>('stats')
        .then((value) => {
          if (active) {
            setStats(value);
            setStatsError('');
          }
        })
        .catch((cause: unknown) => {
          if (active) {
            setStatsError(String(cause instanceof Error ? cause.message : cause));
          }
        });
    void refresh();
    const timer = window.setInterval(() => {
      void refresh();
    }, 30_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (!cooldown) return;
    const timer = window.setInterval(
      () => setCooldown((value) => Math.max(0, value - 1)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [cooldown > 0]);

  const resolveModel = useCallback(async () => {
    setError('');
    setMessage('');
    setModel(undefined);
    setProfileId(undefined);
    try {
      const parsed = parseChinaUrl(url);
      if (personal && !token.trim()) {
        throw new Error('Nhập access token tài khoản Bambu China của bạn.');
      }
      setBusy('resolve');
      const value = await makerworldRequest<Model>(
        'resolve',
        {
          url: parsed.url,
          model_id: parsed.modelId,
          profile_id: parsed.profileId,
        },
        personal ? token : '',
      );
      if (!value.design || !Array.isArray(value.instances)) {
        throw new Error('Máy chủ trả dữ liệu mẫu không hợp lệ.');
      }
      setModel(value);
      setProfileId(
        value.profile_id ?? value.instances.find((item) => item.profileId)?.profileId,
      );
      setTab(0);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(undefined);
    }
  }, [personal, token, url]);

  const download = useCallback(async () => {
    if (!model || !profileId) return;
    setBusy('download');
    setError('');
    setMessage('');
    try {
      const saved = await makerworldRequest<boolean | string | null>(
        'download',
        { model_id: model.model_id, profile_id: profileId },
        personal ? token : '',
      );
      setMessage(saved ? 'Đã lưu file 3MF thành công.' : 'Đã hủy lưu file.');
      if (!personal) setCooldown(20);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(undefined);
      if (!personal) {
        void makerworldRequest<Stats>('stats')
          .then(setStats)
          .catch(() => {});
      }
    }
  }, [model, personal, profileId, token]);

  const extension = model?.design.designExtension ?? {};
  const guides = useMemo(() => extractRecords(extension.design_guide), [extension]);
  const materials = useMemo(
    () =>
      ['boms', 'boms_of_filaments', 'boms_of_materials', 'boms_of_other_parts'].flatMap(
        (key) => extractRecords(extension[key]),
      ),
    [extension],
  );
  const exhausted = !personal && stats?.remaining_downloads === 0;

  return {
    desktop,
    url,
    setUrl: (value: string) => {
      setUrl(value);
      setModel(undefined);
      setError('');
    },
    token,
    setToken,
    personal,
    setPersonal: (next: boolean) => {
      setPersonal(next);
      setModel(undefined);
      setToken('');
    },
    stats,
    statsError,
    model,
    profileId,
    setProfileId,
    preview,
    setPreview,
    tab,
    setTab,
    busy,
    message,
    error,
    cooldown,
    guides,
    materials,
    exhausted,
    resolveModel,
    download,
    safeLink,
    plainText,
  };
}
