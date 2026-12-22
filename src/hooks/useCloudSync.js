import { requireAccount } from '../utils/characterBackup';
import { useEffect, useRef, useState } from 'react';
import { CLOUD_CONFIG_KEY, JSONBIN_BASE_URL } from '../constants/storage';
import { loadCloudConfig, sanitizeImportedData } from '../utils/storage';

export function useCloudSync({ saveData, setSaveData, showBanner, onBeforePull }) {
  const [cloudConfig, setCloudConfig] = useState(loadCloudConfig);
  const [cloudBusy, setCloudBusy] = useState(false);

  const autoSyncTimerRef = useRef(null);
  const lastAttempt = useRef(saveData);
  const latest = useRef(saveData);
  useEffect(() => { latest.current = saveData; }, [saveData]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CLOUD_CONFIG_KEY, JSON.stringify(cloudConfig));
    } catch (err) {
      console.warn('Falha ao salvar configuração da nuvem:', err);
    }
  }, [cloudConfig]);

  const pushToCloud = async (dataToSend, { silent = false } = {}) => {
    const trimmedKey = cloudConfig.apiKey.trim();
    const trimmedBinId = cloudConfig.binId.trim();

    if (!trimmedKey) {
      if (!silent) {
        showBanner('Informe a X-Master-Key do JSONBin.io na aba Configuração antes de salvar na nuvem.');
      }
      return;
    }

    lastAttempt.current = dataToSend;
    setCloudBusy(true);
    try {
      const payload = {
        app: 'gc-progression-tracker',
        updatedAt: new Date().toISOString(),
        data: dataToSend,
      };

      if (!trimmedBinId) {
        const res = await fetch(JSONBIN_BASE_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Master-Key': trimmedKey,
            'X-Bin-Name': 'gc-progression-tracker',
          },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json?.message || `HTTP ${res.status}`);
        }
        const createdId = json?.metadata?.id || json?.record?.id || '';
        const stamp = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        setCloudConfig((prev) => ({
          ...prev,
          binId: createdId,
          lastSyncedAt: stamp,
        }));
        if (!silent) {
          showBanner(`Bin criado e progresso salvo na nuvem! Bin ID: ${createdId}`);
        }
      } else {
        const res = await fetch(`${JSONBIN_BASE_URL}/${encodeURIComponent(trimmedBinId)}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'X-Master-Key': trimmedKey,
          },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json?.message || `HTTP ${res.status}`);
        }
        const stamp = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        setCloudConfig((prev) => ({
          ...prev,
          lastSyncedAt: stamp,
        }));
        if (!silent) {
          showBanner(`Progresso sincronizado na nuvem às ${stamp}.`);
        }
      }
    } catch (err) {
      showBanner('Falha ao salvar na nuvem: ' + err.message);
    } finally {
      setCloudBusy(false);
    }
  };

  const pullFromCloud = async () => {
    const trimmedKey = cloudConfig.apiKey.trim();
    const trimmedBinId = cloudConfig.binId.trim();

    if (!trimmedKey || !trimmedBinId) {
      showBanner('Preencha a X-Master-Key e o Bin ID para carregar os dados da nuvem.');
      return;
    }

    setCloudBusy(true);
    try {
      const res = await fetch(`${JSONBIN_BASE_URL}/${encodeURIComponent(trimmedBinId)}/latest`, {
        method: 'GET',
        headers: {
          'X-Master-Key': trimmedKey,
        },
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.message || `HTTP ${res.status}`);
      }
      const rawRecord = json?.record?.data || json?.record || json;
      if (latest.current !== saveData) throw new Error('Dados locais alterados. Tente novamente.');
      requireAccount(rawRecord);
      const sanitized = sanitizeImportedData(rawRecord);
      const snapshot = saveData;
      if (typeof onBeforePull === 'function') {
        onBeforePull(snapshot);
      }
      lastAttempt.current = sanitized;
      setSaveData(sanitized, 'Carregar da nuvem');
      const stamp = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      setCloudConfig((prev) => ({
        ...prev,
        lastSyncedAt: stamp,
      }));
      showBanner(`Dados carregados da nuvem às ${stamp}.`, snapshot);
    } catch (err) {
      showBanner('Falha ao carregar da nuvem: ' + err.message);
    } finally {
      setCloudBusy(false);
    }
  };

  useEffect(() => {
    if (cloudBusy || lastAttempt.current === saveData || !cloudConfig.autoSync || !cloudConfig.apiKey.trim()) {
      return;
    }
    if (autoSyncTimerRef.current) {
      clearTimeout(autoSyncTimerRef.current);
    }
    autoSyncTimerRef.current = setTimeout(() => {
      pushToCloud(saveData, { silent: true });
    }, cloudConfig.intervalMs);

    return () => {
      if (autoSyncTimerRef.current) {
        clearTimeout(autoSyncTimerRef.current);
      }
    };
  }, [saveData, cloudBusy, cloudConfig.intervalMs, cloudConfig.autoSync, cloudConfig.apiKey, cloudConfig.binId]);

  return {
    cloudConfig,
    setCloudConfig,
    cloudBusy,
    pushToCloud,
    pullFromCloud,
  };
}
