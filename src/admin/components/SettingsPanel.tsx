import { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { cloneSiteSettings, type SiteSettings } from '../../types/site-settings';
import {
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
  type AdminLabels,
} from '../labels';

interface SettingsPanelProps {
  labels: AdminLabels;
  settings: SiteSettings;
  loaded: boolean;
  loading: boolean;
  onSave: (settings: SiteSettings) => Promise<void>;
}

export function SettingsPanel({ labels: t, settings, loaded, loading, onSave }: SettingsPanelProps) {
  const [draft, setDraft] = useState<SiteSettings>(() => cloneSiteSettings(settings));
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    setDraft(cloneSiteSettings(settings));
    setLocalError('');
  }, [settings]);

  async function handleSave() {
    const cleaned: SiteSettings = {
      branches: draft.branches.map((branch) => ({
        nameAr: branch.nameAr.trim(),
        nameEn: branch.nameEn.trim(),
      })),
      phoneNumbers: draft.phoneNumbers.map((phone) => phone.trim()),
      heroStatAr: draft.heroStatAr.trim(),
      heroStatEn: draft.heroStatEn.trim(),
    };
    const valid =
      cleaned.branches.length > 0 &&
      cleaned.branches.every((branch) => branch.nameAr && branch.nameEn) &&
      cleaned.phoneNumbers.length > 0 &&
      cleaned.phoneNumbers.every(Boolean) &&
      cleaned.heroStatAr &&
      cleaned.heroStatEn;
    if (!valid) {
      setLocalError(t.settingsError);
      return;
    }
    setLocalError('');
    await onSave(cleaned);
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-text">{t.settings}</h2>
          <p className="text-sm text-text-muted">{t.settingsHint}</p>
        </div>
        <button
          type="button"
          disabled={loading || !loaded}
          onClick={() => void handleSave()}
          className={primaryButtonClass}
        >
          <Save className="h-4 w-4" /> {t.save}
        </button>
      </div>

      {!loaded && (
        <p role="alert" className="rounded-lg border border-error/30 bg-surface px-4 py-3 text-sm font-semibold text-error">
          {t.settingsNotLoaded}
        </p>
      )}
      {localError && (
        <p role="alert" className="rounded-lg border border-error/30 bg-surface px-4 py-3 text-sm font-semibold text-error">
          {localError}
        </p>
      )}

      <div className="space-y-4 rounded-lg border border-border bg-surface p-5 shadow-subtle">
        <h3 className="font-bold">{t.branches}</h3>
        {draft.branches.map((branch, index) => (
          <div key={index} className="grid gap-3 md:grid-cols-[1fr_1fr_auto] md:items-end">
            <div>
              <label className={labelClass}>{t.branchAr}</label>
              <input
                className={inputClass}
                value={branch.nameAr}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    branches: draft.branches.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, nameAr: event.target.value } : item,
                    ),
                  })
                }
              />
            </div>
            <div>
              <label className={labelClass}>{t.branchEn}</label>
              <input
                className={inputClass}
                dir="ltr"
                value={branch.nameEn}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    branches: draft.branches.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, nameEn: event.target.value } : item,
                    ),
                  })
                }
              />
            </div>
            <button
              type="button"
              disabled={draft.branches.length <= 1}
              onClick={() =>
                setDraft({ ...draft, branches: draft.branches.filter((_, itemIndex) => itemIndex !== index) })
              }
              className="flex items-center justify-center gap-2 rounded border border-error/30 bg-surface px-3 py-2 text-xs font-bold text-error disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Trash2 className="h-4 w-4" /> {t.delete}
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            setDraft({ ...draft, branches: [...draft.branches, { nameAr: '', nameEn: '' }] })
          }
          className={secondaryButtonClass}
        >
          <Plus className="h-4 w-4" /> {t.addBranch}
        </button>
      </div>

      <div className="space-y-4 rounded-lg border border-border bg-surface p-5 shadow-subtle">
        <h3 className="font-bold">{t.phoneNumbers}</h3>
        {draft.phoneNumbers.map((phone, index) => (
          <div key={index} className="grid gap-3 md:grid-cols-[1fr_auto] md:items-end">
            <div>
              <label className={labelClass}>{t.phone}</label>
              <input
                className={inputClass}
                dir="ltr"
                type="tel"
                value={phone}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    phoneNumbers: draft.phoneNumbers.map((item, itemIndex) =>
                      itemIndex === index ? event.target.value : item,
                    ),
                  })
                }
              />
            </div>
            <button
              type="button"
              disabled={draft.phoneNumbers.length <= 1}
              onClick={() =>
                setDraft({
                  ...draft,
                  phoneNumbers: draft.phoneNumbers.filter((_, itemIndex) => itemIndex !== index),
                })
              }
              className="flex items-center justify-center gap-2 rounded border border-error/30 bg-surface px-3 py-2 text-xs font-bold text-error disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Trash2 className="h-4 w-4" /> {t.delete}
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setDraft({ ...draft, phoneNumbers: [...draft.phoneNumbers, ''] })}
          className={secondaryButtonClass}
        >
          <Plus className="h-4 w-4" /> {t.addPhone}
        </button>
      </div>

      <div className="grid gap-4 rounded-lg border border-border bg-surface p-5 shadow-subtle md:grid-cols-2">
        <div>
          <label className={labelClass}>{t.heroStatAr}</label>
          <input
            className={inputClass}
            value={draft.heroStatAr}
            onChange={(event) => setDraft({ ...draft, heroStatAr: event.target.value })}
          />
        </div>
        <div>
          <label className={labelClass}>{t.heroStatEn}</label>
          <input
            className={inputClass}
            dir="ltr"
            value={draft.heroStatEn}
            onChange={(event) => setDraft({ ...draft, heroStatEn: event.target.value })}
          />
        </div>
      </div>
    </section>
  );
}
