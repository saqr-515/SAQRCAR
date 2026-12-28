import { useEffect, useState } from 'react';
import { Save, Trash2, X } from 'lucide-react';
import type { Car } from '../../types/car';
import {
  carStatuses,
  inputClass,
  labelClass,
  secondaryButtonClass,
  type AdminLabels,
  type Lang,
} from '../labels';
import type { AdminCar, CarStatus } from '../types';

export function CarEditor({
  item,
  isNew,
  lang,
  labels: t,
  loading,
  onChange,
  onSave,
  onDelete,
  onClose,
}: {
  item: AdminCar;
  isNew: boolean;
  lang: Lang;
  labels: AdminLabels;
  loading: boolean;
  onChange: (item: AdminCar) => void;
  onSave: () => void;
  onDelete: () => void;
  onClose: () => void;
}) {
  const car = item.car;
  const [specsText, setSpecsText] = useState(() => JSON.stringify(car.specs, null, 2));
  const [specsError, setSpecsError] = useState('');
  const [imageError, setImageError] = useState('');
  const [imageUploaded, setImageUploaded] = useState(false);

  useEffect(() => {
    setSpecsText(JSON.stringify(item.car.specs, null, 2));
    setSpecsError('');
  }, [item.car.id]);

  const updateCar = (patch: Partial<Car>) => onChange({ ...item, car: { ...car, ...patch } });

  const handleImageFile = (file: File | undefined) => {
    setImageError('');
    setImageUploaded(false);
    if (!file) return;
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type) || file.size === 0 || file.size > 2 * 1024 * 1024) {
      setImageError(t.imageUploadError);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateCar({ image: reader.result });
        setImageUploaded(true);
      } else {
        setImageError(t.imageUploadError);
      }
    };
    reader.onerror = () => setImageError(t.imageUploadError);
    reader.readAsDataURL(file);
  };
  const textField = (label: string, key: keyof Car, dir?: 'ltr' | 'rtl') => (
    <div>
      <label className={labelClass}>{label}</label>
      <input
        className={inputClass}
        dir={dir}
        value={String(car[key] ?? '')}
        onChange={(event) => updateCar({ [key]: event.target.value } as Partial<Car>)}
      />
    </div>
  );
  const numberField = (label: string, key: keyof Car, step = '1') => (
    <div>
      <label className={labelClass}>{label}</label>
      <input
        className={inputClass}
        type="number"
        step={step}
        value={Number(car[key] ?? 0)}
        onChange={(event) => updateCar({ [key]: Number(event.target.value) } as Partial<Car>)}
      />
    </div>
  );

  return (
    <section className="rounded-lg border border-accent/50 bg-surface p-5 shadow-subtle sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-bold">{isNew ? t.addCar : `${t.editCar}: ${lang === 'ar' ? car.nameAr : car.nameEn}`}</h3>
        <div className="flex gap-2">
          <button type="button" onClick={onClose} className={secondaryButtonClass} aria-label={t.close}>
            <X className="h-4 w-4" /> {t.close}
          </button>
          {!isNew && (
            <button type="button" onClick={onDelete} className="flex items-center justify-center gap-2 rounded border border-error/30 bg-surface px-4 py-2.5 text-sm font-bold text-error">
              <Trash2 className="h-4 w-4" /> {t.delete}
            </button>
          )}
          <button
            type="button"
            disabled={loading || Boolean(specsError)}
            onClick={onSave}
            className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60"
          >
            <Save className="h-4 w-4" /> {t.save}
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <div>
          <label className={labelClass}>ID</label>
          <input className={inputClass} dir="ltr" disabled={!isNew} value={car.id} onChange={(event) => updateCar({ id: event.target.value })} />
        </div>
        <div>
          <label className={labelClass}>{t.status}</label>
          <select className={inputClass} value={item.status} onChange={(event) => onChange({ ...item, status: event.target.value as CarStatus })}>
            {carStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        </div>
        <label className="flex items-center gap-3 rounded-lg border border-border px-3 py-2 text-sm font-bold">
          <input type="checkbox" checked={item.isPublished} onChange={(event) => onChange({ ...item, isPublished: event.target.checked })} />
          {t.published}
        </label>

        {textField('الاسم بالعربية', 'nameAr')}
        {textField('Name in English', 'nameEn', 'ltr')}
        {textField('العلامة بالعربية', 'brandAr')}
        {textField('Brand in English', 'brandEn', 'ltr')}
        {textField('الموديل / Model', 'model')}
        <div>
          <label className={labelClass}>الفئة / Category</label>
          <select className={inputClass} value={car.category} onChange={(event) => updateCar({ category: event.target.value as Car['category'] })}>
            {['السيدان', 'السيارات متعددة الاستخدامات SUV', 'الهجينة HEV', 'العائلية والفخمة'].map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>
        {numberField(t.price, 'price')}
        {numberField(t.monthly, 'pricePerMonth')}
        {numberField('السنة / Year', 'year')}
        {numberField('الممشى كم / Mileage KM', 'mileage')}
        <div>
          <label className={labelClass}>ناقل الحركة</label>
          <select className={inputClass} value={car.transmission} onChange={(event) => updateCar({ transmission: event.target.value as Car['transmission'] })}>
            <option value="أوتوماتيك">أوتوماتيك</option>
            <option value="يدوي">يدوي</option>
          </select>
        </div>
        <div>
          <label className={labelClass}>الوقود</label>
          <select className={inputClass} value={car.fuelType} onChange={(event) => updateCar({ fuelType: event.target.value as Car['fuelType'] })}>
            <option value="بنزين">بنزين</option>
            <option value="كهرباء">كهرباء</option>
            <option value="هجين">هجين</option>
          </select>
        </div>
        {textField('نوع الهيكل بالعربية', 'bodyTypeAr')}
        {textField('Body type in English', 'bodyTypeEn', 'ltr')}
        {textField('المحرك بالعربية', 'engineAr')}
        {textField('Engine in English', 'engineEn', 'ltr')}
        {textField('الدفع بالعربية', 'drivetrainAr')}
        {textField('Drivetrain in English', 'drivetrainEn', 'ltr')}
        {textField('الموقع بالعربية', 'locationAr')}
        {textField('Location in English', 'locationEn', 'ltr')}
        {textField('شارة الحالة بالعربية', 'conditionTagAr')}
        {textField('Condition tag in English', 'conditionTagEn', 'ltr')}
        {numberField('المقاعد / Seats', 'seats')}
        {numberField('التقييم / Rating', 'rating', '0.1')}
        {numberField('عدد التقييمات / Reviews', 'reviewsCount')}
        <label className="flex items-center gap-3 rounded-lg border border-border px-3 py-2 text-sm font-bold">
          <input type="checkbox" checked={Boolean(car.isFeatured)} onChange={(event) => updateCar({ isFeatured: event.target.checked })} />
          مميزة / Featured
        </label>
        <label className="flex items-center gap-3 rounded-lg border border-border px-3 py-2 text-sm font-bold">
          <input type="checkbox" checked={Boolean(car.isNew)} onChange={(event) => updateCar({ isNew: event.target.checked })} />
          جديدة / New
        </label>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="lg:col-span-2">
          <label className={labelClass}>{t.image}</label>
          <input
            className={inputClass}
            dir="ltr"
            value={car.image.startsWith('data:') ? '' : car.image}
            placeholder={car.image.startsWith('data:') ? t.imageUploaded : undefined}
            onChange={(event) => {
              setImageUploaded(false);
              updateCar({ image: event.target.value });
            }}
          />
          <label className={`${labelClass} mt-3`}>{t.imageUpload}</label>
          <input
            className={inputClass}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => {
              handleImageFile(event.target.files?.[0]);
              event.target.value = '';
            }}
          />
          <p className="mt-1 text-xs text-text-muted">{t.imageUploadHint}</p>
          {imageError && <p role="alert" className="mt-1 text-xs font-bold text-error">{imageError}</p>}
          {imageUploaded && !imageError && <p className="mt-1 text-xs font-semibold text-success">{t.imageUploaded}</p>}
          {car.image && <img src={car.image} alt="" className="mt-3 h-48 w-full rounded-lg border border-border object-cover" />}
        </div>
        <div>
          <label className={labelClass}>{t.gallery}</label>
          <textarea className={inputClass} dir="ltr" rows={5} value={car.gallery.join('\n')} onChange={(event) => updateCar({ gallery: event.target.value.split('\n').map((line) => line.trim()).filter(Boolean) })} />
        </div>
        <div>
          <label className={labelClass}>{t.featuresAr}</label>
          <textarea className={inputClass} rows={5} value={car.featuresAr.join('\n')} onChange={(event) => updateCar({ featuresAr: event.target.value.split('\n').map((line) => line.trim()).filter(Boolean) })} />
        </div>
        <div>
          <label className={labelClass}>{t.featuresEn}</label>
          <textarea className={inputClass} dir="ltr" rows={5} value={car.featuresEn.join('\n')} onChange={(event) => updateCar({ featuresEn: event.target.value.split('\n').map((line) => line.trim()).filter(Boolean) })} />
        </div>
        <div>
          <label className={labelClass}>{t.specs}</label>
          <textarea
            className={inputClass}
            dir="ltr"
            rows={8}
            value={specsText}
            onChange={(event) => {
              setSpecsText(event.target.value);
              try {
                const parsed = JSON.parse(event.target.value) as Car['specs'];
                if (!Array.isArray(parsed)) throw new Error('Specs must be an array');
                setSpecsError('');
                updateCar({ specs: parsed });
              } catch {
                setSpecsError(t.specsHint);
              }
            }}
          />
          <p className={`mt-1 text-xs ${specsError ? 'font-bold text-error' : 'text-text-muted'}`}>{specsError || t.specsHint}</p>
        </div>
        <div>
          <label className={labelClass}>الوصف بالعربية</label>
          <textarea className={inputClass} rows={5} value={car.descriptionAr} onChange={(event) => updateCar({ descriptionAr: event.target.value })} />
        </div>
        <div>
          <label className={labelClass}>Description in English</label>
          <textarea className={inputClass} dir="ltr" rows={5} value={car.descriptionEn} onChange={(event) => updateCar({ descriptionEn: event.target.value })} />
        </div>
      </div>
    </section>
  );
}
