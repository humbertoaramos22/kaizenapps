import React, { useState } from 'react';
import { Plus, Globe, Eye, Calendar, Image, CreditCard as Edit, EyeOff, Trash2 } from 'lucide-react';
import { Domain, User } from '../../types';
import { domainService } from '../../lib/supabase';
import { CreateDomainModal } from './CreateDomainModal';
import { EditDomainModal } from './EditDomainModal';

interface DomainManagementProps {
  domains: Domain[];
  currentUser: User;
  onDomainCreated: () => void;
  onDomainUpdated: () => void;
}

export function DomainManagement({ domains, currentUser, onDomainCreated, onDomainUpdated }: DomainManagementProps) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingDomain, setEditingDomain] = useState<Domain | null>(null);
  const [deletingDomain, setDeletingDomain] = useState<Domain | null>(null);
  const [loading, setLoading] = useState(false);
  const [showOriginal, setShowOriginal] = useState<{ [key: string]: boolean }>({});

  const toggleShowOriginal = (domainId: string) => {
    setShowOriginal(prev => ({
      ...prev,
      [domainId]: !prev[domainId]
    }));
  };

  const handleDeleteDomain = async (domain: Domain) => {
    setLoading(true);
    try {
      // Delete domain image if it exists
      if (domain.image_url) {
        await domainService.deleteDomainImage(domain.image_url);
      }
      
      // Delete the domain (this will cascade delete user_domains due to foreign key)
      await domainService.deleteDomain(domain.id);
      
      setDeletingDomain(null);
      onDomainUpdated();
    } catch (error) {
      console.error('Failed to delete domain:', error);
      alert('Failed to delete domain. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Domain Management</h2>
          <p className="text-gray-600 mt-1">Create and manage domains with masked names for user access</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Domain</span>
        </button>
      </div>

      {/* Professional Table Layout */}
      {domains.length > 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Domain
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Masked Name
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Original URL
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {domains.map((domain, index) => (
                  <tr key={domain.id} className={`hover:bg-gray-50 transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-gray-25'}`}>
                    {/* Domain Column with Image */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-3">
                        {domain.image_url ? (
                          <img
                            src={domain.image_url}
                            alt={domain.image_alt || domain.masked_name}
                            className="w-10 h-10 object-cover rounded-lg border border-gray-200 flex-shrink-0"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                              e.currentTarget.nextElementSibling?.classList.remove('hidden');
                            }}
                          />
                        ) : null}
                        <div className={`bg-green-100 p-2 rounded-lg flex-shrink-0 ${domain.image_url ? 'hidden' : ''}`}>
                          <Globe className="w-5 h-5 text-green-600" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium text-gray-900 truncate">
                            {domain.masked_name}
                          </div>
                          <div className="text-xs text-gray-500">
                            ID: {domain.id.slice(0, 8)}...
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Masked Name Column */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          <Globe className="w-3 h-3 mr-1" />
                          {domain.masked_name}
                        </span>
                      </div>
                    </td>

                    {/* Original URL Column */}
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <div className="font-mono text-sm text-gray-900 max-w-xs truncate">
                          {showOriginal[domain.id] 
                            ? domain.original_domain 
                            : '●'.repeat(Math.min(domain.original_domain.length, 30))
                          }
                        </div>
                        <button
                          onClick={() => toggleShowOriginal(domain.id)}
                          className="text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0"
                          title={showOriginal[domain.id] ? "Hide URL" : "Show URL"}
                        >
                          {showOriginal[domain.id] ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </td>

                    {/* Created Column */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-500">
                        <Calendar className="w-4 h-4 mr-2" />
                        <div>
                          <div className="text-sm text-gray-900">
                            {new Date(domain.created_at).toLocaleDateString()}
                          </div>
                          <div className="text-xs text-gray-500">
                            {new Date(domain.created_at).toLocaleTimeString([], { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Actions Column */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => setEditingDomain(domain)}
                          className="inline-flex items-center space-x-1 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-sm font-medium rounded-lg transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => setDeletingDomain(domain)}
                          className="inline-flex items-center space-x-1 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 text-sm font-medium rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Table Footer with Summary */}
          <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-500">
                Showing {domains.length} domain{domains.length !== 1 ? 's' : ''}
              </div>
              <div className="text-sm text-gray-500">
                Total domains: {domains.length}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Empty State */
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Globe className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No domains yet</h3>
          <p className="text-gray-600 mb-6 max-w-sm mx-auto">
            Add your first domain to start managing user access with masked names
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg transition-colors font-medium"
          >
            <Plus className="w-5 h-5" />
            <span>Add Your First Domain</span>
          </button>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingDomain && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="bg-red-100 p-2 rounded-lg">
                  <Trash2 className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Delete Domain</h3>
                  <p className="text-sm text-gray-600">This action cannot be undone</p>
                </div>
              </div>
              
              <div className="mb-4">
                <p className="text-gray-700 mb-2">
                  Are you sure you want to delete <strong>"{deletingDomain.masked_name}"</strong>?
                </p>
                <p className="text-sm text-gray-600">
                  This will permanently remove the domain and all user assignments to it.
                </p>
              </div>
              
              <div className="flex space-x-3">
                <button
                  onClick={() => setDeletingDomain(null)}
                  disabled={loading}
                  className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDeleteDomain(deletingDomain)}
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white rounded-lg transition-colors"
                >
                  {loading ? 'Deleting...' : 'Delete Domain'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Domain Modal */}
      {showCreateModal && (
        <CreateDomainModal
          currentUser={currentUser}
          onClose={() => setShowCreateModal(false)}
          onDomainCreated={() => {
            setShowCreateModal(false);
            onDomainCreated();
          }}
        />
      )}

      {/* Edit Domain Modal */}
      {editingDomain && (
        <EditDomainModal
          domain={editingDomain}
          currentUser={currentUser}
          onClose={() => setEditingDomain(null)}
          onDomainUpdated={() => {
            setEditingDomain(null);
            onDomainUpdated();
          }}
        />
      )}
    </div>
  );
}