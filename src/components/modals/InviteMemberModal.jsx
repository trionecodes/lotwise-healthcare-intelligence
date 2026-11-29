import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { useApp } from '../../context/AppContext';

export function InviteMemberModal() {
  const { activeModal, setActiveModal, inviteMember } = useApp();
  const isOpen = activeModal?.type === 'inviteMember';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Cold-Chain Tech');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    inviteMember({ name, email, role });
    setName('');
    setEmail('');
    setActiveModal(null);
  };

  return (
    <Modal
      open={isOpen}
      onClose={() => setActiveModal(null)}
      title="Invite Team Member"
      subtitle="Grant role-based workspace access for Valley Ridge Hub"
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[12px] font-medium text-[#374151] mb-1">
            Full Name
          </label>
          <input
            type="text"
            required
            placeholder="e.g., Jordan Patel"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-[#D1D5DB] px-3 py-2 text-[13px] focus:border-[#166534] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[12px] font-medium text-[#374151] mb-1">
            Work Email
          </label>
          <input
            type="email"
            required
            placeholder="jordan.patel@valleyridge.ag"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-[#D1D5DB] px-3 py-2 text-[13px] focus:border-[#166534] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[12px] font-medium text-[#374151] mb-1">
            Assigned Role
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-[13px] focus:border-[#166534] focus:outline-none"
          >
            <option value="Operations Lead">Operations Lead</option>
            <option value="Cold-Chain Tech">Cold-Chain Tech</option>
            <option value="Sales & Dispatch">Sales &amp; Dispatch</option>
            <option value="Auditor (Read-Only)">Auditor (Read-Only)</option>
          </select>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#F3F4F6]">
          <button
            type="button"
            onClick={() => setActiveModal(null)}
            className="rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-[12px] font-medium text-[#374151] hover:bg-[#F9FAFB]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-[#166534] px-4 py-2 text-[12px] font-medium text-white hover:bg-[#14532D]"
          >
            Send Invite
          </button>
        </div>
      </form>
    </Modal>
  );
}
