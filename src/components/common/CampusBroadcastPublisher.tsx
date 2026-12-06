import React, { useState } from 'react';
import { Megaphone, Send, CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input, Select, Textarea } from '../ui/Input';
import { campusStore } from '../../lib/store';
import type { BroadcastSeverity, UserProfile, UserRole } from '../../types';

interface CampusBroadcastPublisherProps {
  institutionId: string;
  user: UserProfile;
}

export const CampusBroadcastPublisher: React.FC<CampusBroadcastPublisherProps> = ({
  institutionId,
  user,
}) => {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [severity, setSeverity] = useState<BroadcastSeverity>('ADVISORY');
  const [targetScope, setTargetScope] = useState<'ALL' | UserRole>('ALL');
  const [hostelBlock, setHostelBlock] = useState('');
  const [sentNotice, setSentNotice] = useState(false);

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    campusStore.publishCampusBroadcast({
      institution_id: institutionId,
      title,
      message,
      severity,
      target_roles: targetScope === 'ALL' ? 'ALL' : [targetScope],
      target_hostel_block: hostelBlock || undefined,
      sender_name: user.full_name,
      sender_role: user.role,
    });

    setTitle('');
    setMessage('');
    setHostelBlock('');
    setSentNotice(true);
    setTimeout(() => setSentNotice(false), 3000);
  };

  return (
    <Card className="border-amber-200/80 dark:border-amber-800/40 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-bold flex items-center gap-2">
          <Megaphone className="w-4 h-4 text-amber-600" /> Urgent Campus Broadcast & Emergency Alert Publisher
        </CardTitle>
        <CardDescription className="text-xs">
          Send priority banners (`INFO`, `ADVISORY`, `URGENT`, `EMERGENCY`) to selected campus roles or hostel blocks.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handlePublish} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Broadcast Title"
              placeholder="e.g. Heavy Rain Hostel Gate Advisory"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <Select
              label="Severity Level"
              value={severity}
              onChange={(e) => setSeverity(e.target.value as BroadcastSeverity)}
            >
              <option value="INFO">INFO (Standard)</option>
              <option value="ADVISORY">ADVISORY (Notice)</option>
              <option value="URGENT">URGENT (High Priority)</option>
              <option value="EMERGENCY">EMERGENCY (Persistent SOS)</option>
            </Select>
            <Select
              label="Target Audience"
              value={targetScope}
              onChange={(e) => setTargetScope(e.target.value as typeof targetScope)}
            >
              <option value="ALL">All Campus Roles</option>
              <option value="student">Students Only</option>
              <option value="parent">Parents / Guardians</option>
              <option value="warden">Hostel Wardens</option>
              <option value="maintenance">Maintenance Staff</option>
              <option value="teacher">Faculty / Teachers</option>
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div className="sm:col-span-2">
              <Textarea
                label="Alert Message"
                rows={2}
                placeholder="Enter clear instructions or emergency action steps..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Input
                label="Hostel Block (Optional)"
                placeholder="e.g. Block A"
                value={hostelBlock}
                onChange={(e) => setHostelBlock(e.target.value)}
              />
              <Button type="submit" variant="teal" className="w-full" leftIcon={<Send className="w-3.5 h-3.5" />}>
                Publish Broadcast
              </Button>
            </div>
          </div>

          {sentNotice && (
            <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Campus broadcast published to active portal banners!
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  );
};
