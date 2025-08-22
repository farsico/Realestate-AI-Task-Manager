import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import ModalWrapper from './ModalWrapper';

interface ReassignMemberModalProps {
    memberToDelete: User;
    teamMembers: User[];
    onClose: (reassignToId: string | null) => void;
}

const ReassignMemberModal: React.FC<ReassignMemberModalProps> = ({ memberToDelete, teamMembers, onClose }) => {
    const [reassignTo, setReassignTo] = useState<string | null>(null);
    const availableMembers = teamMembers.filter(m => m.id !== memberToDelete.id);

    useEffect(() => {
        if (availableMembers.length > 0) {
            setReassignTo(availableMembers[0].id);
        }
    }, [availableMembers]);

    return (
        <ModalWrapper title="ارجاع وظایف و حذف کاربر">
             <p className="mb-4">
                کاربر <span className="font-bold">{memberToDelete.name}</span> دارای وظایف ارجاع شده است. لطفا قبل از حذف، وظایف را به شخص دیگری منتقل کنید.
            </p>
            <label className="block">
                <span className="text-gray-700">انتقال وظایف به:</span>
                <select
                    value={reassignTo || ''}
                    onChange={(e) => setReassignTo(e.target.value)}
                    className="mt-1 block w-full rounded-lg border border-gray-300 p-2"
                    disabled={availableMembers.length === 0}
                >
                    {availableMembers.length > 0 ? (
                        availableMembers.map(member => (
                            <option key={member.id} value={member.id}>{member.name}</option>
                        ))
                    ) : (
                        <option>کاربر دیگری برای ارجاع وجود ندارد</option>
                    ) }
                </select>
            </label>
            <div className="mt-6 flex justify-end space-x-2 rtl:space-x-reverse">
                <button onClick={() => onClose(null)} className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300">لغو</button>
                <button onClick={() => onClose(reassignTo)} disabled={!reassignTo} className="px-4 py-2 bg-red-600 text-white rounded-lg disabled:bg-gray-400 hover:bg-red-700">تایید و حذف</button>
            </div>
        </ModalWrapper>
    );
};

export default ReassignMemberModal;
