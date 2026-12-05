import React, { useMemo, useState } from 'react';
import {
  Bell,
  Building2,
  Check,
  Database,
  Mail,
  Percent,
  Plus,
  ReceiptText,
  Save,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { initials, money } from '../lib/utils.js';
import { Field, IconButton, PageHeading } from '../components/ui.jsx';

const settingsTabs = [
  { id: 'profile', label: 'Business profile', icon: Building2 },
  { id: 'invoice', label: 'Invoice settings', icon: ReceiptText },
  { id: 'tax', label: 'Tax & payments', icon: Percent },
  { id: 'team', label: 'Team & access', icon: Users },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'data', label: 'Demo data', icon: Database },
];

function SwitchRow({ title, description, checked, onChange }) {
  return (
    <label className="toggle-row">
      <span>
        <strong>{title}</strong>
        <small>{description}</small>
      </span>
      <span className={`switch ${checked ? 'on' : ''}`}>
        <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
        <i />
      </span>
    </label>
  );
}

export default function SettingsPage({ settings, onSave, onReset, showToast }) {
  const [tab, setTab] = useState('profile');
  const [draft, setDraft] = useState(settings);
  const [invite, setInvite] = useState({ name: '', email: '', role: 'Cashier' });

  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(settings), [draft, settings]);

  const update = (patch) => setDraft((current) => ({ ...current, ...patch }));
  const updateNotification = (key, value) => setDraft((current) => ({
    ...current,
    notifications: { ...current.notifications, [key]: value },
  }));

  const toggleMethod = (method) => {
    if (draft.methods.includes(method) && draft.methods.length === 1) {
      showToast('Keep at least one payment method switched on.', 'info');
      return;
    }
    update({
      methods: draft.methods.includes(method)
        ? draft.methods.filter((item) => item !== method)
        : [...draft.methods, method],
    });
  };

  const addMember = () => {
    if (!invite.name.trim() || !invite.email.trim()) {
      showToast('Add a name and email for the new team member.', 'info');
      return;
    }
    update({
      team: [
        ...draft.team,
        {
          id: `team-${Date.now()}`,
          name: invite.name.trim(),
          email: invite.email.trim(),
          role: invite.role,
          active: true,
        },
      ],
    });
    setInvite({ name: '', email: '', role: 'Cashier' });
    showToast('Team member added. Save changes to keep it.');
  };

  const removeMember = (member) => {
    update({ team: draft.team.filter((item) => item.id !== member.id) });
    showToast(`${member.name} removed from the team list.`, 'info');
  };

  const save = () => {
    onSave(draft);
    showToast('Your settings have been saved.');
  };

  return (
    <>
      <PageHeading
        eyebrow="MAKE IT YOURS"
        title="Settings"
        description="The little details that keep your bakery running smoothly."
      />

      <div className="settings-layout">
        <nav className="settings-nav" aria-label="Settings sections">
          {settingsTabs.map(({ id, label, icon: Icon }) => (
            <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>
              <Icon size={15} />
              <span>{label}</span>
            </button>
          ))}
          <div className="settings-nav-note">
            <ShieldCheck size={17} />
            <div>
              <strong>Local demo mode</strong>
              <small>Changes are saved in this browser.</small>
            </div>
          </div>
        </nav>

        <section className="panel settings-panel">
          {tab === 'profile' && (
            <>
              <div className="panel-heading">
                <div><h2>Business profile</h2><p>How customers see your bakery on their invoices.</p></div>
                <span className="settings-logo"><img src={`${import.meta.env.BASE_URL}hunner-logo.png`} alt="Hunner Bakery logo" /></span>
              </div>
              <div className="settings-form">
                <Field label="Business name"><input value={draft.businessName} onChange={(event) => update({ businessName: event.target.value })} /></Field>
                <Field label="Tagline"><input value={draft.tagline} onChange={(event) => update({ tagline: event.target.value })} /></Field>
                <Field label="Business email"><input type="email" value={draft.email} onChange={(event) => update({ email: event.target.value })} /></Field>
                <Field label="Phone number"><input value={draft.phone} onChange={(event) => update({ phone: event.target.value })} /></Field>
                <Field label="Address" className="full"><input value={draft.address} onChange={(event) => update({ address: event.target.value })} /></Field>
                <Field label="GSTIN"><input value={draft.gstin} onChange={(event) => update({ gstin: event.target.value })} /></Field>
                <Field label="Currency"><input value="Indian Rupee (INR ₹)" readOnly /></Field>
              </div>
            </>
          )}

          {tab === 'invoice' && (
            <>
              <div className="panel-heading">
                <div><h2>Invoice settings</h2><p>Numbering, stock alerts and the warm words at the bottom.</p></div>
              </div>
              <div className="settings-form">
                <Field label="Invoice prefix" hint="Example: HB-1042">
                  <input value={draft.invoicePrefix} onChange={(event) => update({ invoicePrefix: event.target.value.toUpperCase().slice(0, 6) })} />
                </Field>
                <Field label="Next invoice number">
                  <input type="number" min="1" value={draft.nextNumber} onChange={(event) => update({ nextNumber: Number(event.target.value) })} />
                </Field>
                <Field label="Low stock alert at">
                  <input type="number" min="0" value={draft.lowStockThreshold} onChange={(event) => update({ lowStockThreshold: Number(event.target.value) })} />
                </Field>
                <Field label="Currency">
                  <input value="INR" readOnly />
                </Field>
                <Field label="Receipt footer note" className="full">
                  <textarea rows={2} value={draft.footerNote} onChange={(event) => update({ footerNote: event.target.value })} />
                </Field>
                <Field label="Terms & conditions" className="full">
                  <textarea rows={3} value={draft.terms} onChange={(event) => update({ terms: event.target.value })} />
                </Field>
              </div>
            </>
          )}

          {tab === 'tax' && (
            <>
              <div className="panel-heading">
                <div><h2>Tax & payments</h2><p>Keep the maths honest and the checkout quick.</p></div>
              </div>
              <div className="settings-form">
                <Field label="GST rate (%)" hint="Applied to every new sale at checkout.">
                  <input type="number" min="0" max="100" step="0.5" value={draft.taxRate} onChange={(event) => update({ taxRate: Number(event.target.value) })} />
                </Field>
                <Field label="Tax preview">
                  <div className="tax-preview">
                    <span>On {money(1000)}</span>
                    <strong>{money(1000 * (Number(draft.taxRate) / 100))} GST</strong>
                  </div>
                </Field>
              </div>

              <div className="settings-section">
                <h3>Payment methods at checkout</h3>
                <div className="method-options">
                  {['UPI', 'Cash', 'Card', 'Bank transfer'].map((method) => (
                    <button
                      key={method}
                      className={draft.methods.includes(method) ? 'selected' : ''}
                      onClick={() => toggleMethod(method)}
                    >
                      <span className="method-check">{draft.methods.includes(method) && <Check size={12} />}</span>
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              <div className="settings-section toggles">
                <SwitchRow
                  title="Apply GST to new sales"
                  description="Switch off for tax-free or composition billing."
                  checked={draft.taxEnabled}
                  onChange={(value) => update({ taxEnabled: value })}
                />
                <SwitchRow
                  title="Round totals to the nearest rupee"
                  description="Makes cash payments quicker to settle."
                  checked={draft.roundTotals}
                  onChange={(value) => update({ roundTotals: value })}
                />
              </div>
            </>
          )}

          {tab === 'team' && (
            <>
              <div className="panel-heading">
                <div><h2>Team & access</h2><p>Who’s behind the counter with you.</p></div>
                <span className="settings-count">{draft.team.length} members</span>
              </div>
              <div className="team-list">
                {draft.team.map((member) => (
                  <div className="team-row" key={member.id}>
                    <span className="team-avatar">{initials(member.name)}</span>
                    <span className="team-copy">
                      <strong>{member.name}</strong>
                      <small><Mail size={12} /> {member.email}</small>
                    </span>
                    <select
                      value={member.role}
                      onChange={(event) => update({
                        team: draft.team.map((item) => item.id === member.id ? { ...item, role: event.target.value } : item),
                      })}
                    >
                      {['Owner', 'Manager', 'Cashier', 'Baker'].map((role) => <option key={role}>{role}</option>)}
                    </select>
                    <span className={`team-state ${member.active ? 'active' : ''}`}>{member.active ? 'Active' : 'Invited'}</span>
                    {member.role !== 'Owner' && (
                      <IconButton label={`Remove ${member.name}`} className="danger" onClick={() => removeMember(member)}>
                        <Trash2 size={15} />
                      </IconButton>
                    )}
                  </div>
                ))}
              </div>
              <div className="invite-box">
                <h3><Plus size={15} /> Invite a teammate</h3>
                <div className="invite-row">
                  <input placeholder="Full name" value={invite.name} onChange={(event) => setInvite({ ...invite, name: event.target.value })} />
                  <input placeholder="Email address" type="email" value={invite.email} onChange={(event) => setInvite({ ...invite, email: event.target.value })} />
                  <select value={invite.role} onChange={(event) => setInvite({ ...invite, role: event.target.value })}>
                    {['Manager', 'Cashier', 'Baker'].map((role) => <option key={role}>{role}</option>)}
                  </select>
                  <button className="button button-dark" onClick={addMember}>Add</button>
                </div>
                <small>In the live build this would send a real email invite with role-based access.</small>
              </div>
            </>
          )}

          {tab === 'notifications' && (
            <>
              <div className="panel-heading">
                <div><h2>Notifications</h2><p>Only the nudges that actually help.</p></div>
              </div>
              <div className="settings-section toggles">
                <SwitchRow
                  title="Low stock alerts"
                  description="Tell me before a favourite runs out."
                  checked={draft.notifications.lowStock}
                  onChange={(value) => updateNotification('lowStock', value)}
                />
                <SwitchRow
                  title="Pending payment reminders"
                  description="Keep an eye on invoices that need a nudge."
                  checked={draft.notifications.pendingPayments}
                  onChange={(value) => updateNotification('pendingPayments', value)}
                />
                <SwitchRow
                  title="Daily sales summary"
                  description="A warm little recap at the end of each day."
                  checked={draft.notifications.dailySummary}
                  onChange={(value) => updateNotification('dailySummary', value)}
                />
                <SwitchRow
                  title="Checkout sound"
                  description="A soft chime when a sale is completed."
                  checked={draft.notifications.sound}
                  onChange={(value) => updateNotification('sound', value)}
                />
              </div>
              <div className="settings-note-card">
                <Bell size={17} />
                <div>
                  <strong>In-app notifications are live in this demo.</strong>
                  <p>Look for the bell in the top bar — it already surfaces low stock and pending payments. Email and SMS delivery arrive with the backend.</p>
                </div>
              </div>
            </>
          )}

          {tab === 'data' && (
            <>
              <div className="panel-heading">
                <div><h2>Demo data</h2><p>Everything lives in your browser for now.</p></div>
              </div>
              <div className="data-summary">
                <div><strong>{settings.invoicePrefix}-{settings.nextNumber}</strong><span>Next invoice number</span></div>
                <div><strong>{draft.team.length}</strong><span>Team members</span></div>
                <div><strong>{draft.methods.length}</strong><span>Payment methods</span></div>
              </div>
              <div className="danger-zone">
                <div>
                  <strong>Reset the demo workspace</strong>
                  <p>This clears products, customers, invoices and settings from this browser, then restores the fresh sample data. It cannot be undone.</p>
                </div>
                <button className="button button-danger" onClick={onReset}>
                  <Trash2 size={15} /> Reset demo data
                </button>
              </div>
              <div className="settings-note-card">
                <Database size={17} />
                <div>
                  <strong>Backend-ready foundation</strong>
                  <p>The PostgreSQL schema in <code>database/schema.sql</code> already covers businesses, users, customers, products, invoices, line items, payments and stock movements. The frontend is designed to plug straight into it.</p>
                </div>
              </div>
            </>
          )}

          {tab !== 'data' && (
            <div className="settings-footer">
              <span>{dirty ? 'You have unsaved changes.' : 'Everything is saved on this device.'}</span>
              <button className="button button-dark" onClick={save} disabled={!dirty}>
                {dirty ? <Save size={15} /> : <Check size={15} />} {dirty ? 'Save changes' : 'Saved'}
              </button>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
