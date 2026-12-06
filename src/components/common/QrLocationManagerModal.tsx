import React, { useState, useEffect } from 'react';
import { QrCode, Printer, Plus, Download, MapPin } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input, Select } from '../ui/Input';
import { QrBadgePreview } from './QrBadgePreview';
import { campusStore } from '../../lib/store';
import type { QrAssetType, QrLocationTag } from '../../types';

interface QrLocationManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  institutionId: string;
}

const ASSET_TYPES: Array<{ value: QrAssetType; label: string; defaultCat: string }> = [
  { value: 'HOSTEL_ROOM', label: 'Hostel Room', defaultCat: 'Fan or lighting' },
  { value: 'WASHROOM', label: 'Washroom / Restroom', defaultCat: 'Washroom cleanliness' },
  { value: 'WATER_COOLER', label: 'Water Cooler / RO', defaultCat: 'Drinking water' },
  { value: 'LAB', label: 'Laboratory', defaultCat: 'Laboratory' },
  { value: 'CLASSROOM', label: 'Classroom / Lecture Hall', defaultCat: 'Classroom equipment' },
  { value: 'COMMON_AREA', label: 'Common Area / Corridor', defaultCat: 'General campus issue' },
];

export const QrLocationManagerModal: React.FC<QrLocationManagerModalProps> = ({
  isOpen,
  onClose,
  institutionId,
}) => {
  const [tags, setTags] = useState<QrLocationTag[]>([]);
  const [selectedTag, setSelectedTag] = useState<QrLocationTag | null>(null);

  const [building, setBuilding] = useState('Kalpana Chawla Girls Hostel');
  const [block, setBlock] = useState('Block A');
  const [floor, setFloor] = useState('2nd Floor');
  const [roomOrZone, setRoomOrZone] = useState('');
  const [assetType, setAssetType] = useState<QrAssetType>('HOSTEL_ROOM');
  const [suggestedCategory, setSuggestedCategory] = useState('Fan or lighting');

  useEffect(() => {
    const update = () => {
      const list = campusStore.getQrLocations(institutionId);
      setTags(list);
      if (!selectedTag && list.length > 0) setSelectedTag(list[0]);
    };
    update();
    return campusStore.subscribe(update);
  }, [institutionId, selectedTag]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!building.trim() || !roomOrZone.trim()) return;
    const created = campusStore.createQrLocation({
      institution_id: institutionId,
      building,
      block,
      floor,
      room_or_zone: roomOrZone,
      asset_type: assetType,
      suggested_category: suggestedCategory,
    });
    setSelectedTag(created);
    setRoomOrZone('');
  };

  const handleDownloadJsonLabel = (tag: QrLocationTag) => {
    const payload = JSON.stringify(
      {
        code: tag.code,
        institution_id: tag.institution_id,
        building: tag.building,
        block: tag.block,
        floor: tag.floor,
        room_or_zone: tag.room_or_zone,
        suggested_category: tag.suggested_category,
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${tag.code}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Campus QR Location Generator & Labels"
      description="Generate printable QR tags for hostel rooms, labs, washrooms, and water coolers for instant Scan-to-Report."
      maxWidth="2xl"
    >
      <div className="space-y-5">
        {/* Create New QR Location Form */}
        <form onSubmit={handleCreate} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 space-y-3">
          <div className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-teal-brand" /> Register New Location QR Tag
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <Input
              label="Building / Hostel"
              value={building}
              onChange={(e) => setBuilding(e.target.value)}
              required
            />
            <Input label="Block / Wing" value={block} onChange={(e) => setBlock(e.target.value)} required />
            <Input label="Floor" value={floor} onChange={(e) => setFloor(e.target.value)} required />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
            <Input
              label="Room / Zone"
              placeholder="e.g. A-305 or RO Cooler 2"
              value={roomOrZone}
              onChange={(e) => setRoomOrZone(e.target.value)}
              required
            />
            <Select
              label="Asset Type"
              value={assetType}
              onChange={(e) => {
                const val = e.target.value as QrAssetType;
                setAssetType(val);
                const found = ASSET_TYPES.find((a) => a.value === val);
                if (found) setSuggestedCategory(found.defaultCat);
              }}
            >
              {ASSET_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </Select>
            <Button type="submit" variant="teal" size="sm" leftIcon={<QrCode className="w-4 h-4" />}>
              Generate QR Tag
            </Button>
          </div>
        </form>

        {/* Active Tags + Printable Label Preview */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            <span className="text-xs font-bold text-muted uppercase tracking-wider">
              Registered Campus QR Tags ({tags.length})
            </span>
            {tags.map((tag) => (
              <button
                key={tag.id}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={`w-full text-left p-2.5 rounded-xl border text-xs transition ${
                  selectedTag?.id === tag.id
                    ? 'border-teal-brand bg-teal-50/70 dark:bg-teal-950/30'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <div className="font-mono font-bold text-teal-800 dark:text-teal-300">{tag.code}</div>
                <div className="text-slate-700 dark:text-slate-200 font-medium mt-0.5 flex items-center gap-1">
                  <MapPin className="w-3 h-3 shrink-0" /> {tag.label}
                </div>
                <div className="text-[10px] text-muted mt-0.5">
                  Auto-category: {tag.suggested_category}
                </div>
              </button>
            ))}
          </div>

          {selectedTag && (
            <div className="p-4 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 flex flex-col items-center text-center justify-between gap-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-teal-brand">
                CampusSaathi Scan-to-Report Label
              </div>
              <QrBadgePreview value={selectedTag.code} size={120} label={selectedTag.label} />
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-slate-900 dark:text-white">{selectedTag.label}</p>
                <p className="text-[11px] text-muted">
                  {selectedTag.floor} • Category: {selectedTag.suggested_category}
                </p>
              </div>
              <div className="flex items-center gap-2 w-full justify-center">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => window.print()}
                  leftIcon={<Printer className="w-3.5 h-3.5" />}
                >
                  Print Label
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="teal"
                  onClick={() => handleDownloadJsonLabel(selectedTag)}
                  leftIcon={<Download className="w-3.5 h-3.5" />}
                >
                  Download QR Data
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};
