import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppHeader from '../components/AppHeader.jsx';
import BillUpload from '../components/BillUpload.jsx';
import BillExtractionForm from '../components/BillExtractionForm.jsx';
import PrimaryButton from '../components/PrimaryButton.jsx';
import SecondaryButton from '../components/SecondaryButton.jsx';
import { ErrorStateCard } from '../components/DataStateBanner.jsx';
import { useBizKavachStore } from '../hooks/useBizKavachStore.jsx';
import { toIsoDateString } from '../services/apiMappers.js';
import { extractDemoBillFields } from '../services/bizKavachService.js';
import { EVIDENCE_IMAGES } from '../assets/evidenceImages.js';

export default function AddPurchaseBillPage() {
  const navigate = useNavigate();
  const { addPurchaseBill, isSavingBill } = useBizKavachStore();

  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedMimeType, setSelectedMimeType] = useState(null);
  const [previewImage, setPreviewImage] = useState(
    EVIDENCE_IMAGES.billAbcWholesale
  );
  const [processingStatus, setProcessingStatus] = useState('done');
  const [savedMessageVisible, setSavedMessageVisible] = useState(false);
  const [saveError, setSaveError] = useState('');
  const objectUrlRef = useRef(null);

  const [formData, setFormData] = useState({
    billNumber: '',
    supplier: 'ABC Wholesale',
    billDate: '12 Dec 2026',
    itemName: 'Rice bags',
    quantity: 20,
    unitPrice: 1200,
    total: 24000,
  });

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  const handleFileSelected = ({ file, fileName, mimeType, previewUrl }) => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }
    objectUrlRef.current = previewUrl;
    setSelectedFile(file);
    setSelectedMimeType(mimeType || null);
    setPreviewImage(previewUrl);
    setProcessingStatus('processing');
    setSavedMessageVisible(false);
    setSaveError('');

    setTimeout(() => {
      const extracted = extractDemoBillFields(fileName);
      setFormData((prev) => ({
        ...extracted,
        billNumber: prev.billNumber || '',
      }));
      setProcessingStatus('done');
    }, 250);
  };

  const handleConfirmAndSave = async () => {
    setSaveError('');
    if (!formData.supplier.trim() || !formData.itemName.trim()) {
      setSaveError('Please enter both supplier and item name before saving.');
      return;
    }
    if (formData.billDate.trim() && !toIsoDateString(formData.billDate)) {
      setSaveError('Please enter a valid bill date (for example, 18 Dec 2026 or 2026-12-18).');
      return;
    }

    try {
      const savedBill = await addPurchaseBill({
        ...formData,
        file: selectedFile,
      });
      if (savedBill?.fileUrl) {
        setPreviewImage(savedBill.fileUrl);
        setSelectedMimeType(savedBill.originalMimeType || selectedMimeType);
      }
      setSavedMessageVisible(true);
    } catch (err) {
      setSaveError(err?.message || 'Unable to upload and save the purchase bill. Please try again.');
    }
  };

  const handleScanAnother = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setSelectedFile(null);
    setSelectedMimeType(null);
    setPreviewImage(EVIDENCE_IMAGES.billAbcWholesale);
    setSavedMessageVisible(false);
    setSaveError('');
    setFormData({
      billNumber: '',
      supplier: '',
      billDate: '18 Dec 2026',
      itemName: '',
      quantity: 1,
      unitPrice: 0,
      total: 0,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <AppHeader
        title="Add purchase bill"
        subtitle="Keep a record of your stock purchases."
        backTo="/merchant/dashboard"
        backLabel="Back to BizKavach Dashboard"
      />

      <main className="flex-1 p-lg flex flex-col gap-lg pb-32">
        {saveError && <ErrorStateCard message={saveError} />}

        <BillUpload
          previewImage={previewImage}
          previewMimeType={selectedMimeType}
          selectedFileName={selectedFile?.name || ''}
          processingStatus={processingStatus}
          onFileSelected={handleFileSelected}
        />

        <BillExtractionForm
          formData={formData}
          onChange={(next) => {
            setSavedMessageVisible(false);
            setSaveError('');
            setFormData(next);
          }}
          savedMessageVisible={savedMessageVisible}
        />
      </main>

      <div className="bg-surface border-t border-outline p-lg sticky bottom-0 z-20 flex flex-col gap-sm">
        <PrimaryButton onClick={handleConfirmAndSave} disabled={isSavingBill}>
          <span>{isSavingBill ? 'Uploading & saving bill...' : 'Confirm and save bill'}</span>
        </PrimaryButton>
        <SecondaryButton
          disabled={isSavingBill}
          onClick={() => {
            if (savedMessageVisible) {
              navigate('/merchant/inventory');
            } else {
              handleScanAnother();
            }
          }}
        >
          <span>{savedMessageVisible ? 'View My Stock Records' : 'Scan another bill'}</span>
        </SecondaryButton>
      </div>
    </>
  );
}
