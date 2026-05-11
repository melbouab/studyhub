'use client';

import { useEffect, useState } from 'react';
import { feedApi } from '@/lib/api';
import { Post } from '@/types';
import { FileText, Image as ImageIcon, Link as LinkIcon, Download } from 'lucide-react';
import Link from 'next/link';

export default function LibraryPage() {
  const [documents, setDocuments] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    feedApi.getFeed()
      .then((data) => {
        // Filter out posts that do not have an attachment
        const docs = data.filter((p) => p.fileUrl != null);
        setDocuments(docs);
      })
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  const getFileIcon = (type: string) => {
    if (type === 'PDF') return <FileText size={32} color="#ef4444" strokeWidth={1.5} />;
    if (type === 'IMAGE') return <ImageIcon size={32} color="#3b82f6" strokeWidth={1.5} />;
    return <LinkIcon size={32} color="#22c55e" strokeWidth={1.5} />;
  };

  if (isLoading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
        Loading library...
      </div>
    );
  }

  return (
    <div style={{ padding: '1rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>Document Library</h1>
        <p style={{ color: '#64748b', fontSize: '0.95rem' }}>Browse all files, notes, and resources shared by the community.</p>
      </div>

      {documents.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 2rem', backgroundColor: '#fff', borderRadius: '16px', border: '1px dashed #cbd5e1' }}>
          <FileText size={48} color="#cbd5e1" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: '#334155', marginBottom: '0.5rem' }}>No documents yet</h3>
          <p style={{ color: '#64748b' }}>When users attach files to their posts, they will appear here.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {documents.map((doc) => (
            <div 
              key={doc.id}
              style={{
                backgroundColor: '#fff',
                borderRadius: '16px',
                padding: '1.5rem',
                boxShadow: '0 4px 12px rgba(0,0,0,0.04), 0 1px 3px rgba(0,0,0,0.02)',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                border: '1px solid #f1f5f9',
                transition: 'transform 0.2s, box-shadow 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.06), 0 4px 8px rgba(0,0,0,0.03)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.04), 0 1px 3px rgba(0,0,0,0.02)';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                <div style={{ 
                  width: '56px', height: '56px', borderRadius: '12px', flexShrink: 0,
                  backgroundColor: doc.fileType === 'PDF' ? '#fef2f2' : doc.fileType === 'IMAGE' ? '#eff6ff' : '#f0fdf4',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  {getFileIcon(doc.fileType || 'DOCUMENT')}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 600, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', lineHeight: 1.3 }}>
                    {doc.fileName || 'Untitled Document'}
                  </h3>
                  <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.2rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <span style={{ fontWeight: 500 }}>{doc.fileSize || 'Unknown size'}</span>
                    <span>•</span>
                    <span>{doc.fileType || 'DOCUMENT'}</span>
                  </div>
                </div>
              </div>

              <div style={{ flex: 1 }}>
                <p style={{ margin: 0, fontSize: '0.88rem', color: '#475569', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', lineHeight: 1.5 }}>
                  From: <strong>{doc.title}</strong>
                </p>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span>Shared by {doc.authorName}</span>
                  {doc.moduleTitle && (
                    <>
                      <span>in</span>
                      <span style={{ backgroundColor: '#f1f5f9', padding: '0.1rem 0.4rem', borderRadius: '4px', color: '#475569', fontWeight: 500 }}>{doc.moduleTitle}</span>
                    </>
                  )}
                </div>
              </div>

              <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
                <a 
                  href={doc.fileUrl || '#'} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    width: '100%',
                    padding: '0.6rem',
                    backgroundColor: '#f8fafc',
                    color: '#3b82f6',
                    textDecoration: 'none',
                    borderRadius: '8px',
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    transition: 'background-color 0.2s, color 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#eff6ff';
                    e.currentTarget.style.color = '#2563eb';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#f8fafc';
                    e.currentTarget.style.color = '#3b82f6';
                  }}
                >
                  <Download size={16} strokeWidth={2.5} />
                  Download
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
