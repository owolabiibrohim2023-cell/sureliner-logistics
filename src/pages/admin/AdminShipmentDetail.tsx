import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, MapPin, Package, User, Send, ShieldAlert, ExternalLink } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { Textarea } from '@/components/common/Textarea';
import { Modal } from '@/components/common/Modal';
import { ShipmentStatusBadge, PaymentStatusBadge, Badge } from '@/components/common/Badge';
import { TrackingTimeline } from '@/components/shipment/TrackingTimeline';
import { useToast } from '@/context/ToastContext';
import { getShipmentById, updateShipmentStatus, updateShipmentDetails, issueCarrierTracking } from '@/services/shipmentService';
import { SHIPMENT_STATUS_LABELS, NIGERIAN_STATES, PACKAGE_CATEGORIES, TRACKING_ISSUANCE_LABELS } from '@/utils/constants';
import { formatDate, formatDateTime } from '@/utils/format';
import type { ShipmentStatus } from '@/types';
import { carriers, buildCarrierTrackingUrl } from '@/config/carriers';

export function AdminShipmentDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();
  const [tick, setTick] = useState(0);
  const shipment = useMemo(() => (id ? getShipmentById(id) : undefined), [id, tick]);

  const [status, setStatus] = useState<ShipmentStatus>('awaiting_payment');
  const [statusNote, setStatusNote] = useState('');
  const [statusLocation, setStatusLocation] = useState('');
  const [estimatedDelivery, setEstimatedDelivery] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Tracking issuance
  const [carrierId, setCarrierId] = useState('');
  const [carrierTrackingNumber, setCarrierTrackingNumber] = useState('');
  const [sendEmailOnIssue, setSendEmailOnIssue] = useState(true);
  const [issuingTracking, setIssuingTracking] = useState(false);

  const [showEdit, setShowEdit] = useState(false);
  const [editForm, setEditForm] = useState<any>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const [syncedId, setSyncedId] = useState<string | null>(null);
  if (shipment && syncedId !== shipment.id) {
    setSyncedId(shipment.id);
    setStatus(shipment.status);
    setStatusLocation(shipment.events[shipment.events.length - 1]?.location || `${shipment.sender.city}, ${shipment.sender.state}`);
    setEstimatedDelivery(shipment.estimatedDelivery || '');
    setCarrierId(shipment.carrierId || '');
    setCarrierTrackingNumber(shipment.carrierTrackingNumber || '');
  }

  if (!shipment) {
    return (
      <div className="space-y-4">
        <button onClick={() => navigate('/admin/shipments')} className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-ink">
          <ArrowLeft className="h-4 w-4" /> Back to shipments
        </button>
        <div className="rounded-2xl border border-line bg-white p-10 text-center">
          <p className="text-base font-semibold text-ink">Shipment not found</p>
          <p className="mt-2 text-sm text-muted">The shipment record you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  const handleStatusUpdate = async () => {
    setUpdatingStatus(true);
    try {
      await new Promise((r) => setTimeout(r, 400));
      updateShipmentStatus(shipment.id, status, {
        description: statusNote.trim() || undefined,
        location: statusLocation.trim() || undefined,
        estimatedDelivery: estimatedDelivery || undefined,
      });
      setStatusNote('');
      setTick((t) => t + 1);
      toast.success('Status updated', `Shipment status changed to ${SHIPMENT_STATUS_LABELS[status]}.`);
    } catch (err: any) {
      toast.error('Update failed', err?.message || 'Could not update status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleIssueTracking = async () => {
    const carrier = carriers.find((c) => c.id === carrierId);
    if (!carrier) {
      toast.error('Carrier required', 'Select the carrier that will handle this shipment.');
      return;
    }
    if (!carrierTrackingNumber.trim()) {
      toast.error('Tracking number required', 'Enter the actual carrier tracking number.');
      return;
    }
    setIssuingTracking(true);
    try {
      await new Promise((r) => setTimeout(r, 400));
      const res = issueCarrierTracking({
        shipmentId: shipment.id,
        carrierId: carrier.id,
        carrierName: carrier.name,
        carrierTrackingNumber: carrierTrackingNumber.trim(),
        sendEmail: sendEmailOnIssue,
      });
      if (res.error) {
        toast.error('Cannot issue tracking', res.error);
        return;
      }
      setTick((t) => t + 1);
      toast.success(
        'Tracking issued',
        sendEmailOnIssue
          ? 'Carrier tracking was saved. Email was marked as sent in demo mode (production uses server-side email).'
          : 'Carrier tracking was saved.',
      );
    } finally {
      setIssuingTracking(false);
    }
  };

  const openEdit = () => {
    setEditForm({
      senderFullName: shipment.sender.fullName,
      senderPhone: shipment.sender.phone,
      senderEmail: shipment.sender.email,
      senderAddress: shipment.sender.address,
      senderCity: shipment.sender.city,
      senderState: shipment.sender.state,
      senderCountry: shipment.sender.country,
      receiverFullName: shipment.receiver.fullName,
      receiverPhone: shipment.receiver.phone,
      receiverEmail: shipment.receiver.email,
      receiverAddress: shipment.receiver.address,
      receiverCity: shipment.receiver.city,
      receiverState: shipment.receiver.state,
      receiverCountry: shipment.receiver.country,
      packageDescription: shipment.package.description,
      packageCategory: shipment.package.category,
      weight: shipment.package.weight,
      quantity: shipment.package.quantity,
      dimensions: shipment.package.dimensions || '',
      specialInstructions: shipment.package.specialInstructions || '',
      shippingMethod: shipment.shippingMethod,
      pickupPreference: shipment.pickupPreference,
      deliveryPreference: shipment.deliveryPreference,
    });
    setShowEdit(true);
  };

  const saveEdit = async () => {
    if (!editForm) return;
    setSavingEdit(true);
    try {
      await new Promise((r) => setTimeout(r, 400));
      updateShipmentDetails(shipment.id, {
        sender: {
          fullName: editForm.senderFullName, phone: editForm.senderPhone, email: editForm.senderEmail,
          address: editForm.senderAddress, city: editForm.senderCity, state: editForm.senderState, country: editForm.senderCountry,
        },
        receiver: {
          fullName: editForm.receiverFullName, phone: editForm.receiverPhone, email: editForm.receiverEmail,
          address: editForm.receiverAddress, city: editForm.receiverCity, state: editForm.receiverState, country: editForm.receiverCountry,
        },
        package: {
          description: editForm.packageDescription, category: editForm.packageCategory, weight: editForm.weight,
          quantity: Number(editForm.quantity) || 1, dimensions: editForm.dimensions || undefined, specialInstructions: editForm.specialInstructions || undefined,
        },
        shippingMethod: editForm.shippingMethod,
        pickupPreference: editForm.pickupPreference,
        deliveryPreference: editForm.deliveryPreference,
      });
      setShowEdit(false);
      setTick((t) => t + 1);
      toast.success('Shipment updated', 'Shipment details have been saved.');
    } finally {
      setSavingEdit(false);
    }
  };

  const setEdit = (key: string, value: any) => setEditForm((f: any) => ({ ...f, [key]: value }));

  const carrierTrackingUrl = shipment.carrierId && shipment.carrierTrackingNumber
    ? buildCarrierTrackingUrl(shipment.carrierId, shipment.carrierTrackingNumber)
    : null;

  const canIssueTracking = shipment.paymentStatus === 'paid' && ['payment_confirmed', 'processing', 'ready_for_dispatch', 'dispatched', 'in_transit', 'out_for_delivery', 'delivered'].includes(shipment.status);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <button onClick={() => navigate('/admin/shipments')} className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-ink mb-3">
            <ArrowLeft className="h-4 w-4" /> Back to shipments
          </button>
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-gold">Shipment Detail</p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{shipment.bookingReference}</h1>
          <p className="mt-1 text-sm text-muted">Internal ref: {shipment.trackingNumber} · Created {formatDate(shipment.createdAt)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <ShipmentStatusBadge status={shipment.status} />
          <PaymentStatusBadge status={shipment.paymentStatus} />
          <Badge tone={shipment.trackingIssuanceStatus === 'email_sent' || shipment.trackingIssuanceStatus === 'issued' ? 'success' : shipment.trackingIssuanceStatus === 'email_failed' ? 'danger' : 'neutral'}>
            Tracking: {TRACKING_ISSUANCE_LABELS[shipment.trackingIssuanceStatus]}
          </Badge>
          <Button variant="outline" onClick={openEdit}>Edit Details</Button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7 space-y-6">
          {/* Status update */}
          <div className="rounded-2xl border border-line bg-white p-6">
            <h2 className="text-base font-bold text-ink">Update shipment status</h2>
            <p className="mt-1 text-sm text-muted">Change the shipment status and add a timeline entry. Do not mark as delivered unless confirmed delivered.</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Select label="Shipment status" value={status} onChange={(e) => setStatus(e.target.value as ShipmentStatus)}>
                {Object.entries(SHIPMENT_STATUS_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </Select>
              <Input label="Location" value={statusLocation} onChange={(e) => setStatusLocation(e.target.value)} placeholder="e.g. Abuja, FCT" />
              <div className="sm:col-span-2">
                <Textarea label="Status note / description" value={statusNote} onChange={(e) => setStatusNote(e.target.value)} placeholder="Describe what happened..." rows={3} />
              </div>
              <Input label="Estimated delivery (optional)" type="date" value={estimatedDelivery} onChange={(e) => setEstimatedDelivery(e.target.value)} />
            </div>
            <div className="mt-5 flex justify-end">
              <Button onClick={handleStatusUpdate} loading={updatingStatus} icon={<Save className="h-4 w-4" />}>
                {updatingStatus ? 'Updating...' : 'Update Status'}
              </Button>
            </div>
          </div>

          {/* Carrier tracking issuance */}
          <div className="rounded-2xl border border-line bg-white p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-ink">Carrier tracking issuance</h2>
                <p className="mt-1 text-sm text-muted">Issue the actual carrier tracking number only after payment is verified and the shipment has been processed.</p>
              </div>
            </div>

            {!canIssueTracking && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <div className="flex gap-3">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>
                    Tracking cannot be issued yet. Requirements: payment status must be <span className="font-semibold">Paid</span> (verified) and shipment status must be at least <span className="font-semibold">Payment Confirmed / Processing</span>.
                  </p>
                </div>
              </div>
            )}

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Select label="Shipping carrier" value={carrierId} onChange={(e) => setCarrierId(e.target.value)}>
                <option value="">Select carrier</option>
                {carriers.filter((c) => c.active).map((c) => (
                  <option key={c.id} value={c.id}>{c.name}{c.type === 'freight' ? ' (Freight)' : ''}</option>
                ))}
              </Select>
              <Input
                label="Actual carrier tracking number"
                value={carrierTrackingNumber}
                onChange={(e) => setCarrierTrackingNumber(e.target.value)}
                placeholder="Enter carrier tracking number"
                hint="This is the real tracking number from the carrier (not the Sureliner booking reference)."
              />
            </div>

            <label className="mt-4 flex items-start gap-3 rounded-xl border border-line bg-slate-50 p-4 text-sm text-ink">
              <input type="checkbox" className="mt-1" checked={sendEmailOnIssue} onChange={(e) => setSendEmailOnIssue(e.target.checked)} />
              <span>
                <span className="font-medium block">Send tracking email notification</span>
                <span className="text-xs text-muted">In demo mode this is recorded locally. In production, tracking emails are sent by a Cloud Function/email provider after issuance.</span>
              </span>
            </label>

            <div className="mt-5 flex flex-wrap items-center gap-3 justify-end">
              {carrierTrackingUrl && (
                <a href={carrierTrackingUrl.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-medium text-teal hover:text-teal-dark">
                  Open carrier tracking <ExternalLink className="h-4 w-4" />
                </a>
              )}
              <Button onClick={handleIssueTracking} loading={issuingTracking} icon={<Send className="h-4 w-4" />} disabled={!canIssueTracking}>
                {issuingTracking ? 'Issuing...' : shipment.carrierTrackingNumber ? 'Update & Re-issue Tracking' : 'Issue Tracking'}
              </Button>
            </div>

            <div className="mt-5 rounded-xl bg-slate-50 p-4 text-xs text-muted space-y-1">
              <p><span className="font-medium text-ink">Current carrier:</span> {shipment.carrierName || 'Not assigned'}</p>
              <p><span className="font-medium text-ink">Carrier tracking number:</span> {shipment.carrierTrackingNumber || 'Not issued'}</p>
              <p><span className="font-medium text-ink">Tracking issuance:</span> {TRACKING_ISSUANCE_LABELS[shipment.trackingIssuanceStatus]}</p>
              <p><span className="font-medium text-ink">Issued at:</span> {shipment.trackingIssuedAt ? formatDateTime(shipment.trackingIssuedAt) : '—'}</p>
              <p><span className="font-medium text-ink">Email status:</span> {shipment.trackingEmailStatus || 'not_sent'}{shipment.trackingEmailSentAt ? ` (${formatDateTime(shipment.trackingEmailSentAt)})` : ''}</p>
            </div>
          </div>

          {/* Timeline */}
          <div className="rounded-2xl border border-line bg-white p-6">
            <h2 className="text-base font-bold text-ink">Tracking timeline</h2>
            <p className="mt-1 text-sm text-muted">Internal shipment milestones recorded by Sureliner. Carrier scan events appear on the carrier's official tracking page.</p>
            <div className="mt-6">
              <TrackingTimeline shipment={shipment} />
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="xl:col-span-5 space-y-6">
          <div className="rounded-2xl border border-line bg-white p-6">
            <h2 className="text-base font-bold text-ink">References</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <Row label="Booking reference" value={shipment.bookingReference} />
              <Row label="Internal tracking ID" value={shipment.trackingNumber} />
              <Row label="Carrier" value={shipment.carrierName || 'Not assigned'} />
              <Row label="Carrier tracking #" value={shipment.carrierTrackingNumber || 'Not issued'} />
              <Row label="Payment status" value={shipment.paymentStatus} />
              <Row label="Paid at" value={shipment.paidAt ? formatDateTime(shipment.paidAt) : '—'} />
            </dl>
          </div>

          <div className="rounded-2xl border border-line bg-white p-6">
            <div className="flex items-center gap-2 text-ink">
              <User className="h-4 w-4 text-gold" />
              <h2 className="text-base font-bold">Sender</h2>
            </div>
            <dl className="mt-4 space-y-2 text-sm">
              <Row label="Name" value={shipment.sender.fullName} />
              <Row label="Phone" value={shipment.sender.phone} />
              <Row label="Email" value={shipment.sender.email || '—'} />
              <Row label="Address" value={`${shipment.sender.address}, ${shipment.sender.city}, ${shipment.sender.state}, ${shipment.sender.country}`} />
            </dl>
          </div>

          <div className="rounded-2xl border border-line bg-white p-6">
            <div className="flex items-center gap-2 text-ink">
              <MapPin className="h-4 w-4 text-gold" />
              <h2 className="text-base font-bold">Receiver</h2>
            </div>
            <dl className="mt-4 space-y-2 text-sm">
              <Row label="Name" value={shipment.receiver.fullName} />
              <Row label="Phone" value={shipment.receiver.phone} />
              <Row label="Email" value={shipment.receiver.email || '—'} />
              <Row label="Address" value={`${shipment.receiver.address}, ${shipment.receiver.city}, ${shipment.receiver.state}, ${shipment.receiver.country}`} />
            </dl>
          </div>

          <div className="rounded-2xl border border-line bg-white p-6">
            <div className="flex items-center gap-2 text-ink">
              <Package className="h-4 w-4 text-gold" />
              <h2 className="text-base font-bold">Package & Shipping</h2>
            </div>
            <dl className="mt-4 space-y-2 text-sm">
              <Row label="Description" value={shipment.package.description} />
              <Row label="Category" value={shipment.package.category} />
              <Row label="Weight" value={shipment.package.weight} />
              <Row label="Quantity" value={String(shipment.package.quantity)} />
              <Row label="Method" value={shipment.shippingMethod} />
              <Row label="Pickup" value={shipment.pickupPreference === 'pickup' ? 'Pickup requested' : 'Drop off at Sureliner office'} />
              <Row label="Delivery" value={shipment.deliveryPreference === 'door_delivery' ? 'Door delivery' : 'Pickup point'} />
              {shipment.package.specialInstructions && <Row label="Instructions" value={shipment.package.specialInstructions} />}
            </dl>
          </div>

          <div className="rounded-2xl border border-line bg-white p-6">
            <h2 className="text-base font-bold text-ink">Terms acceptance</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <Row label="Accepted" value={shipment.termsAcceptance?.accepted ? 'Yes' : 'No'} />
              <Row label="Accepted at" value={shipment.termsAcceptance?.acceptedAt ? formatDateTime(shipment.termsAcceptance.acceptedAt) : '—'} />
              <Row label="Version" value={shipment.termsAcceptance?.version || '—'} />
            </dl>
          </div>
        </div>
      </div>

      <Modal open={showEdit} onClose={() => setShowEdit(false)} title="Edit shipment details" description="Update sender, receiver, or package information." size="lg">
        {editForm && (
          <div className="max-h-[65vh] overflow-y-auto pr-1 space-y-6">
            <div>
              <h3 className="text-sm font-bold text-ink">Sender</h3>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <Input label="Full name" value={editForm.senderFullName} onChange={(e) => setEdit('senderFullName', e.target.value)} />
                <Input label="Phone" value={editForm.senderPhone} onChange={(e) => setEdit('senderPhone', e.target.value)} />
                <Input label="Email" value={editForm.senderEmail} onChange={(e) => setEdit('senderEmail', e.target.value)} />
                <Input label="Address" value={editForm.senderAddress} onChange={(e) => setEdit('senderAddress', e.target.value)} />
                <Input label="City" value={editForm.senderCity} onChange={(e) => setEdit('senderCity', e.target.value)} />
                <Select label="State" value={editForm.senderState} onChange={(e) => setEdit('senderState', e.target.value)}>
                  {NIGERIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                  {!NIGERIAN_STATES.includes(editForm.senderState) && <option value={editForm.senderState}>{editForm.senderState}</option>}
                </Select>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-bold text-ink">Receiver</h3>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <Input label="Full name" value={editForm.receiverFullName} onChange={(e) => setEdit('receiverFullName', e.target.value)} />
                <Input label="Phone" value={editForm.receiverPhone} onChange={(e) => setEdit('receiverPhone', e.target.value)} />
                <Input label="Email" value={editForm.receiverEmail || ''} onChange={(e) => setEdit('receiverEmail', e.target.value)} />
                <Input label="Address" value={editForm.receiverAddress} onChange={(e) => setEdit('receiverAddress', e.target.value)} />
                <Input label="City" value={editForm.receiverCity} onChange={(e) => setEdit('receiverCity', e.target.value)} />
                <Input label="State/Region" value={editForm.receiverState} onChange={(e) => setEdit('receiverState', e.target.value)} />
                <Input label="Country" value={editForm.receiverCountry} onChange={(e) => setEdit('receiverCountry', e.target.value)} />
              </div>
            </div>
            <div>
              <h3 className="text-sm font-bold text-ink">Package</h3>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Textarea label="Description" value={editForm.packageDescription} onChange={(e) => setEdit('packageDescription', e.target.value)} rows={3} />
                </div>
                <Select label="Category" value={editForm.packageCategory} onChange={(e) => setEdit('packageCategory', e.target.value)}>
                  {PACKAGE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </Select>
                <Input label="Weight" value={editForm.weight} onChange={(e) => setEdit('weight', e.target.value)} />
                <Input label="Quantity" type="number" min={1} value={editForm.quantity} onChange={(e) => setEdit('quantity', e.target.value)} />
                <Input label="Dimensions" value={editForm.dimensions} onChange={(e) => setEdit('dimensions', e.target.value)} />
                <div className="sm:col-span-2">
                  <Textarea label="Special instructions" value={editForm.specialInstructions} onChange={(e) => setEdit('specialInstructions', e.target.value)} rows={2} />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2 border-t border-line">
              <Button variant="outline" onClick={() => setShowEdit(false)}>Cancel</Button>
              <Button onClick={saveEdit} loading={savingEdit}>{savingEdit ? 'Saving...' : 'Save Changes'}</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3 justify-between py-1.5 border-b border-line/60 last:border-0">
      <dt className="text-muted shrink-0">{label}</dt>
      <dd className="font-medium text-ink text-right">{value}</dd>
    </div>
  );
}
