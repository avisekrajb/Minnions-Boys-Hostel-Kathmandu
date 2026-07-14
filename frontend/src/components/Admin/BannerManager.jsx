import React, { useState, useEffect, useRef } from 'react';
import { 
  Upload, X, GripVertical, Edit2, Trash2, 
  Type, Eye, EyeOff, Plus, Check, AlertCircle,
  Image as ImageIcon, Crop, Maximize, Minimize, Move
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { COLORS } from '../../utils/constants';
import api from '../../api';
import toast from 'react-hot-toast';

const BannerManager = ({ dark }) => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    link: '',
    isTextBanner: false,
    textColor: '#FFFFFF',
    bgColor: '#3B82F6',
    imageData: null,
    imagePreview: null,
    isActive: true,
  });
  const [draggingIndex, setDraggingIndex] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cropMode, setCropMode] = useState(false);
  const [cropData, setCropData] = useState({
    x: 0,
    y: 0,
    width: 100,
    height: 100,
    originalWidth: 0,
    originalHeight: 0,
  });
  const [originalImage, setOriginalImage] = useState(null);
  const [aspectRatio, setAspectRatio] = useState(16/5); // Default banner ratio
  const [selectedRatio, setSelectedRatio] = useState('16:5');
  const canvasRef = useRef(null);
  const cropCanvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const imageRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const textColor = dark ? COLORS.textDark : COLORS.textLight;
  const muted = dark ? COLORS.mutedDark : COLORS.mutedLight;
  const cardStyle = {
    background: dark ? COLORS.cardDark : COLORS.cardLight,
    borderColor: dark ? COLORS.borderDark : COLORS.borderLight,
  };

  const ratios = [
    { label: '16:5 (Banner)', value: 16/5 },
    { label: '16:9 (Widescreen)', value: 16/9 },
    { label: '4:3 (Standard)', value: 4/3 },
    { label: '1:1 (Square)', value: 1 },
    { label: '3:2 (Photo)', value: 3/2 },
    { label: '2:3 (Portrait)', value: 2/3 },
  ];

  // Load banners
  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      setLoading(true);
      const res = await api.get('/banners/admin');
      setBanners(res.data);
    } catch (error) {
      console.error('Fetch banners error:', error);
      if (error.response?.status === 401) {
        toast.error('Please login again to manage banners');
      } else {
        toast.error('Failed to load banners');
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle image selection
  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image too large. Max 10MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        setOriginalImage(img);
        setCropData({
          x: 0,
          y: 0,
          width: img.width,
          height: img.height,
          originalWidth: img.width,
          originalHeight: img.height,
        });
        // Show crop mode
        setCropMode(true);
        // Set preview
        setFormData(prev => ({
          ...prev,
          imagePreview: event.target.result,
        }));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  // Draw image with crop overlay
  useEffect(() => {
    if (cropMode && originalImage && canvasRef.current) {
      drawCropCanvas();
    }
  }, [cropMode, originalImage, cropData, selectedRatio]);

  const drawCropCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const containerWidth = canvas.parentElement.clientWidth - 40;
    const maxHeight = 500;
    
    // Calculate scale to fit image in canvas
    let scaleX = containerWidth / originalImage.width;
    let scaleY = maxHeight / originalImage.height;
    let scale = Math.min(scaleX, scaleY, 1);
    
    const displayWidth = originalImage.width * scale;
    const displayHeight = originalImage.height * scale;
    
    canvas.width = displayWidth;
    canvas.height = displayHeight;
    
    // Draw image
    ctx.drawImage(originalImage, 0, 0, displayWidth, displayHeight);
    
    // Draw crop overlay
    const cropX = (cropData.x / cropData.originalWidth) * displayWidth;
    const cropY = (cropData.y / cropData.originalHeight) * displayHeight;
    const cropW = (cropData.width / cropData.originalWidth) * displayWidth;
    const cropH = (cropData.height / cropData.originalHeight) * displayHeight;
    
    // Dark overlay outside crop area
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Clear crop area (show image)
    ctx.clearRect(cropX, cropY, cropW, cropH);
    ctx.drawImage(originalImage, 0, 0, displayWidth, displayHeight);
    
    // Draw crop border
    ctx.strokeStyle = '#3B82F6';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.strokeRect(cropX, cropY, cropW, cropH);
    ctx.setLineDash([]);
    
    // Draw corners
    const cornerSize = 15;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    
    // Top-left
    ctx.beginPath();
    ctx.moveTo(cropX, cropY + cornerSize);
    ctx.lineTo(cropX, cropY);
    ctx.lineTo(cropX + cornerSize, cropY);
    ctx.stroke();
    
    // Top-right
    ctx.beginPath();
    ctx.moveTo(cropX + cropW - cornerSize, cropY);
    ctx.lineTo(cropX + cropW, cropY);
    ctx.lineTo(cropX + cropW, cropY + cornerSize);
    ctx.stroke();
    
    // Bottom-left
    ctx.beginPath();
    ctx.moveTo(cropX, cropY + cropH - cornerSize);
    ctx.lineTo(cropX, cropY + cropH);
    ctx.lineTo(cropX + cornerSize, cropY + cropH);
    ctx.stroke();
    
    // Bottom-right
    ctx.beginPath();
    ctx.moveTo(cropX + cropW - cornerSize, cropY + cropH);
    ctx.lineTo(cropX + cropW, cropY + cropH);
    ctx.lineTo(cropX + cropW, cropY + cropH - cornerSize);
    ctx.stroke();
  };

  // Handle crop area resize
  const handleCropResize = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    
    const newWidth = x * cropData.originalWidth;
    const newHeight = newWidth / aspectRatio;
    
    // Constrain to image bounds
    const maxWidth = cropData.originalWidth - cropData.x;
    const maxHeight = cropData.originalHeight - cropData.y;
    
    setCropData(prev => ({
      ...prev,
      width: Math.min(newWidth, maxWidth),
      height: Math.min(newHeight, maxHeight),
    }));
  };

  // Handle crop area drag
  const handleCropDrag = (e) => {
    if (!isDragging) return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    
    const newX = x * cropData.originalWidth;
    const newY = y * cropData.originalHeight;
    
    // Constrain to image bounds
    const maxX = cropData.originalWidth - cropData.width;
    const maxY = cropData.originalHeight - cropData.height;
    
    setCropData(prev => ({
      ...prev,
      x: Math.max(0, Math.min(newX - prev.width/2, maxX)),
      y: Math.max(0, Math.min(newY - prev.height/2, maxY)),
    }));
  };

  // Apply crop and resize
  const applyCrop = () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    // Target dimensions (Desktop: 1200x400, Mobile: 375x200)
    const targetWidth = 1200;
    const targetHeight = Math.round(targetWidth / aspectRatio);
    
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    
    // Draw cropped and resized image
    ctx.drawImage(
      originalImage,
      cropData.x, cropData.y, cropData.width, cropData.height,
      0, 0, targetWidth, targetHeight
    );
    
    const croppedDataUrl = canvas.toDataURL('image/webp', 0.9);
    
    setFormData(prev => ({
      ...prev,
      imageData: croppedDataUrl,
      imagePreview: croppedDataUrl,
    }));
    
    setCropMode(false);
    toast.success('Image cropped and resized successfully!');
  };

  // Reset crop
  const resetCrop = () => {
    setCropData({
      x: 0,
      y: 0,
      width: originalImage?.width || 100,
      height: originalImage?.height || 100,
      originalWidth: originalImage?.width || 0,
      originalHeight: originalImage?.height || 0,
    });
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      let url = '/banners';
      let method = 'post';

      if (editingBanner) {
        url = `/banners/${editingBanner._id}`;
        method = 'put';
      }

      const payload = {
        title: formData.title,
        subtitle: formData.subtitle,
        link: formData.link,
        isTextBanner: formData.isTextBanner,
        textColor: formData.textColor,
        bgColor: formData.bgColor,
        isActive: formData.isActive,
        imageData: formData.isTextBanner ? null : formData.imageData,
      };

      const res = await api[method](url, payload);

      if (res.data) {
        toast.success(editingBanner ? 'Banner updated!' : 'Banner added!');
        resetForm();
        fetchBanners();
      }
    } catch (error) {
      console.error('Submit error:', error);
      toast.error(error.response?.data?.message || 'Operation failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle delete
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this banner?')) return;
    
    try {
      await api.delete(`/banners/${id}`);
      toast.success('Banner deleted');
      fetchBanners();
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete banner');
    }
  };

  // Handle reorder (drag and drop)
  const handleDragStart = (index) => {
    setDraggingIndex(index);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = async (dropIndex) => {
    if (draggingIndex === null || draggingIndex === dropIndex) return;

    const reordered = [...banners];
    const [removed] = reordered.splice(draggingIndex, 1);
    reordered.splice(dropIndex, 0, removed);

    const updatedBanners = reordered.map((b, i) => ({
      id: b._id,
      order: i,
    }));

    try {
      await api.put('/banners/reorder', { banners: updatedBanners });
      setBanners(reordered);
      toast.success('Banners reordered');
    } catch (error) {
      console.error('Reorder error:', error);
      toast.error('Failed to reorder');
    }

    setDraggingIndex(null);
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      title: '',
      subtitle: '',
      link: '',
      isTextBanner: false,
      textColor: '#FFFFFF',
      bgColor: '#3B82F6',
      imageData: null,
      imagePreview: null,
      isActive: true,
    });
    setCropMode(false);
    setOriginalImage(null);
    setEditingBanner(null);
    setShowForm(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Edit banner
  const handleEdit = (banner) => {
    setEditingBanner(banner);
    setFormData({
      title: banner.title || '',
      subtitle: banner.subtitle || '',
      link: banner.link || '',
      isTextBanner: banner.isTextBanner || false,
      textColor: banner.textColor || '#FFFFFF',
      bgColor: banner.bgColor || '#3B82F6',
      imageData: banner.imageUrl || null,
      imagePreview: banner.imageUrl || null,
      isActive: banner.isActive !== undefined ? banner.isActive : true,
    });
    setShowForm(true);
  };

  if (loading) {
    return (
      <div className="text-center py-10" style={{ color: muted }}>
        <div className="animate-pulse">Loading banners...</div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h3 className="text-lg font-bold" style={{ color: textColor }}>
            Banner Management
          </h3>
          <p className="text-xs" style={{ color: muted }}>
            {banners.length}/3 banners • Drag to reorder
          </p>
        </div>
        {banners.length < 3 && !showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white"
            style={{ background: COLORS.blue }}
          >
            <Plus size={16} /> Add Banner
          </button>
        )}
      </div>

      {/* Crop Mode */}
      {cropMode && originalImage && (
        <div className="fixed inset-0 z-[200] bg-black/80 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 max-w-4xl w-full max-h-[90vh] overflow-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold" style={{ color: textColor }}>
                <Crop size={20} className="inline mr-2" /> Crop & Resize Image
              </h3>
              <button
                onClick={() => setCropMode(false)}
                className="p-2 rounded-full hover:bg-black/5"
                style={{ color: muted }}
              >
                <X size={24} />
              </button>
            </div>

            {/* Aspect Ratio Selector */}
            <div className="mb-4">
              <label className="block text-sm font-semibold mb-2" style={{ color: textColor }}>
                Aspect Ratio
              </label>
              <div className="flex flex-wrap gap-2">
                {ratios.map((r) => (
                  <button
                    key={r.label}
                    onClick={() => {
                      setSelectedRatio(r.label);
                      setAspectRatio(r.value);
                      // Auto-adjust crop area
                      const ratio = r.value;
                      let newWidth = cropData.width;
                      let newHeight = newWidth / ratio;
                      if (newHeight > cropData.originalHeight) {
                        newHeight = cropData.originalHeight;
                        newWidth = newHeight * ratio;
                      }
                      setCropData(prev => ({
                        ...prev,
                        width: newWidth,
                        height: newHeight,
                      }));
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      selectedRatio === r.label ? 'border-blue-500 bg-blue-500/10 text-blue-500' : ''
                    }`}
                    style={{
                      borderColor: selectedRatio === r.label ? COLORS.blue : dark ? COLORS.borderDark : COLORS.borderLight,
                      color: selectedRatio === r.label ? COLORS.blue : muted,
                    }}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Image with Crop Overlay */}
            <div className="relative bg-gray-100 dark:bg-gray-800 rounded-xl overflow-hidden mb-4">
              <canvas
                ref={canvasRef}
                className="w-full h-auto cursor-move"
                onMouseDown={(e) => {
                  setIsDragging(true);
                  setDragStart({ x: e.clientX, y: e.clientY });
                }}
                onMouseMove={(e) => {
                  if (isDragging) handleCropDrag(e);
                }}
                onMouseUp={() => setIsDragging(false)}
                onMouseLeave={() => setIsDragging(false)}
              />
              {/* Resize handles */}
              <div
                className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize bg-blue-500 rounded-br"
                style={{ marginBottom: '-2px', marginRight: '-2px' }}
                onMouseDown={(e) => {
                  e.stopPropagation();
                  const handleResize = (e2) => {
                    handleCropResize(e2);
                  };
                  const handleUp = () => {
                    document.removeEventListener('mousemove', handleResize);
                    document.removeEventListener('mouseup', handleUp);
                  };
                  document.addEventListener('mousemove', handleResize);
                  document.addEventListener('mouseup', handleUp);
                }}
              />
            </div>

            {/* Crop Controls */}
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div>
                <label className="block text-[10px] font-semibold mb-1" style={{ color: muted }}>
                  X Position
                </label>
                <input
                  type="number"
                  value={Math.round(cropData.x)}
                  onChange={(e) => setCropData(prev => ({ ...prev, x: Number(e.target.value) }))}
                  className="w-full rounded-lg py-1.5 px-2 text-sm border"
                  style={{
                    background: dark ? COLORS.bgDark : '#F7F7FB',
                    borderColor: dark ? COLORS.borderDark : COLORS.borderLight,
                    color: textColor,
                  }}
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold mb-1" style={{ color: muted }}>
                  Y Position
                </label>
                <input
                  type="number"
                  value={Math.round(cropData.y)}
                  onChange={(e) => setCropData(prev => ({ ...prev, y: Number(e.target.value) }))}
                  className="w-full rounded-lg py-1.5 px-2 text-sm border"
                  style={{
                    background: dark ? COLORS.bgDark : '#F7F7FB',
                    borderColor: dark ? COLORS.borderDark : COLORS.borderLight,
                    color: textColor,
                  }}
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold mb-1" style={{ color: muted }}>
                  Zoom (%)
                </label>
                <input
                  type="number"
                  value={Math.round((cropData.width / cropData.originalWidth) * 100)}
                  onChange={(e) => {
                    const zoom = Number(e.target.value) / 100;
                    const newWidth = cropData.originalWidth * zoom;
                    const newHeight = newWidth / aspectRatio;
                    setCropData(prev => ({
                      ...prev,
                      width: Math.min(newWidth, cropData.originalWidth - cropData.x),
                      height: Math.min(newHeight, cropData.originalHeight - cropData.y),
                    }));
                  }}
                  className="w-full rounded-lg py-1.5 px-2 text-sm border"
                  style={{
                    background: dark ? COLORS.bgDark : '#F7F7FB',
                    borderColor: dark ? COLORS.borderDark : COLORS.borderLight,
                    color: textColor,
                  }}
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={applyCrop}
                className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white"
                style={{ background: COLORS.blue }}
              >
                <Check size={16} className="inline mr-2" /> Apply Crop & Resize
              </button>
              <button
                onClick={resetCrop}
                className="px-6 py-2.5 rounded-xl text-sm font-semibold border"
                style={{
                  borderColor: dark ? COLORS.borderDark : COLORS.borderLight,
                  color: muted,
                }}
              >
                Reset
              </button>
              <button
                onClick={() => setCropMode(false)}
                className="px-6 py-2.5 rounded-xl text-sm font-semibold border"
                style={{
                  borderColor: COLORS.red,
                  color: COLORS.red,
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Form */}
      {showForm && !cropMode && (
        <div className="rounded-2xl border p-4 sm:p-6 mb-6" style={cardStyle}>
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-bold" style={{ color: textColor }}>
              {editingBanner ? 'Edit Banner' : 'Add New Banner'}
            </h4>
            <button onClick={resetForm} style={{ color: muted }}>
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold mb-1.5" style={{ color: muted }}>
                  Title (optional)
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full rounded-xl py-2 px-3 text-sm outline-none border"
                  style={{
                    background: dark ? COLORS.bgDark : '#F7F7FB',
                    borderColor: dark ? COLORS.borderDark : COLORS.borderLight,
                    color: textColor,
                  }}
                  placeholder="Banner title"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1.5" style={{ color: muted }}>
                  Subtitle (optional)
                </label>
                <input
                  type="text"
                  value={formData.subtitle}
                  onChange={(e) => setFormData(prev => ({ ...prev, subtitle: e.target.value }))}
                  className="w-full rounded-xl py-2 px-3 text-sm outline-none border"
                  style={{
                    background: dark ? COLORS.bgDark : '#F7F7FB',
                    borderColor: dark ? COLORS.borderDark : COLORS.borderLight,
                    color: textColor,
                  }}
                  placeholder="Banner subtitle"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1.5" style={{ color: muted }}>
                  Link (optional)
                </label>
                <input
                  type="text"
                  value={formData.link}
                  onChange={(e) => setFormData(prev => ({ ...prev, link: e.target.value }))}
                  className="w-full rounded-xl py-2 px-3 text-sm outline-none border"
                  style={{
                    background: dark ? COLORS.bgDark : '#F7F7FB',
                    borderColor: dark ? COLORS.borderDark : COLORS.borderLight,
                    color: textColor,
                  }}
                  placeholder="https://example.com"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1.5" style={{ color: muted }}>
                  Status
                </label>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, isActive: true }))}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${
                      formData.isActive ? 'border-green-500 bg-green-500/10' : ''
                    }`}
                    style={{
                      borderColor: formData.isActive ? COLORS.green : dark ? COLORS.borderDark : COLORS.borderLight,
                      color: formData.isActive ? COLORS.green : muted,
                    }}
                  >
                    <Eye size={14} className="inline mr-1" /> Active
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, isActive: false }))}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${
                      !formData.isActive ? 'border-red-500 bg-red-500/10' : ''
                    }`}
                    style={{
                      borderColor: !formData.isActive ? COLORS.red : dark ? COLORS.borderDark : COLORS.borderLight,
                      color: !formData.isActive ? COLORS.red : muted,
                    }}
                  >
                    <EyeOff size={14} className="inline mr-1" /> Hidden
                  </button>
                </div>
              </div>
            </div>

            {/* Banner Type Toggle */}
            <div className="flex gap-3 my-4">
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, isTextBanner: false }))}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border transition-colors ${
                  !formData.isTextBanner ? 'border-blue-500 bg-blue-500/10' : ''
                }`}
                style={{
                  borderColor: !formData.isTextBanner ? COLORS.blue : dark ? COLORS.borderDark : COLORS.borderLight,
                  color: !formData.isTextBanner ? COLORS.blue : muted,
                }}
              >
                <ImageIcon size={16} className="inline mr-2" /> Image Banner
              </button>
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, isTextBanner: true }))}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border transition-colors ${
                  formData.isTextBanner ? 'border-blue-500 bg-blue-500/10' : ''
                }`}
                style={{
                  borderColor: formData.isTextBanner ? COLORS.blue : dark ? COLORS.borderDark : COLORS.borderLight,
                  color: formData.isTextBanner ? COLORS.blue : muted,
                }}
              >
                <Type size={16} className="inline mr-2" /> Text Banner
              </button>
            </div>

            {/* Image Upload */}
            {!formData.isTextBanner && (
              <div className="mb-4">
                <label className="block text-[11px] font-semibold mb-1.5" style={{ color: muted }}>
                  Banner Image
                </label>
                <div className="relative">
                  {formData.imagePreview ? (
                    <div className="relative rounded-xl overflow-hidden border" style={{ borderColor: dark ? COLORS.borderDark : COLORS.borderLight }}>
                      <img
                        src={formData.imagePreview}
                        alt="Banner preview"
                        className="w-full h-auto max-h-[200px] object-cover"
                      />
                      <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={() => {
                            setCropMode(true);
                            if (formData.imageData) {
                              const img = new Image();
                              img.onload = () => {
                                setOriginalImage(img);
                                setCropData({
                                  x: 0,
                                  y: 0,
                                  width: img.width,
                                  height: img.height,
                                  originalWidth: img.width,
                                  originalHeight: img.height,
                                });
                              };
                              img.src = formData.imageData;
                            }
                          }}
                          className="px-4 py-2 rounded-lg bg-blue-500 text-white text-sm font-semibold hover:bg-blue-600"
                        >
                          <Crop size={16} className="inline mr-2" /> Crop
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setFormData(prev => ({ ...prev, imageData: null, imagePreview: null }));
                            if (fileInputRef.current) fileInputRef.current.value = '';
                          }}
                          className="px-4 py-2 rounded-lg bg-red-500 text-white text-sm font-semibold hover:bg-red-600"
                        >
                          <X size={16} className="inline mr-2" /> Remove
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      className="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer hover:bg-black/5 transition-colors"
                      style={{ borderColor: dark ? COLORS.borderDark : COLORS.borderLight }}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload size={32} style={{ color: muted }} className="mx-auto mb-2" />
                      <p className="text-sm" style={{ color: muted }}>Click to upload or drag and drop</p>
                      <p className="text-[10px]" style={{ color: muted }}>PNG, JPG, WebP up to 10MB</p>
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageSelect}
                  />
                </div>
                <div className="flex gap-4 mt-2 text-[10px]" style={{ color: muted }}>
                  <span>📐 Recommended: 1200x400 (16:5) for desktop</span>
                  <span>📱 Auto-resizes for mobile</span>
                </div>
              </div>
            )}

            {/* Text Banner Settings */}
            {formData.isTextBanner && (
              <div className="grid sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-[11px] font-semibold mb-1.5" style={{ color: muted }}>
                    Text Color
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={formData.textColor}
                      onChange={(e) => setFormData(prev => ({ ...prev, textColor: e.target.value }))}
                      className="h-10 w-10 rounded border cursor-pointer"
                      style={{ borderColor: dark ? COLORS.borderDark : COLORS.borderLight }}
                    />
                    <input
                      type="text"
                      value={formData.textColor}
                      onChange={(e) => setFormData(prev => ({ ...prev, textColor: e.target.value }))}
                      className="flex-1 rounded-xl py-2 px-3 text-sm outline-none border"
                      style={{
                        background: dark ? COLORS.bgDark : '#F7F7FB',
                        borderColor: dark ? COLORS.borderDark : COLORS.borderLight,
                        color: textColor,
                      }}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold mb-1.5" style={{ color: muted }}>
                    Background Color
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={formData.bgColor}
                      onChange={(e) => setFormData(prev => ({ ...prev, bgColor: e.target.value }))}
                      className="h-10 w-10 rounded border cursor-pointer"
                      style={{ borderColor: dark ? COLORS.borderDark : COLORS.borderLight }}
                    />
                    <input
                      type="text"
                      value={formData.bgColor}
                      onChange={(e) => setFormData(prev => ({ ...prev, bgColor: e.target.value }))}
                      className="flex-1 rounded-xl py-2 px-3 text-sm outline-none border"
                      style={{
                        background: dark ? COLORS.bgDark : '#F7F7FB',
                        borderColor: dark ? COLORS.borderDark : COLORS.borderLight,
                        color: textColor,
                      }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Preview */}
            <div className="mb-4">
              <label className="block text-[11px] font-semibold mb-1.5" style={{ color: muted }}>
                Preview (Desktop)
              </label>
              {formData.isTextBanner ? (
                <div
                  className="rounded-xl p-6 text-center"
                  style={{ background: formData.bgColor, color: formData.textColor }}
                >
                  <h3 className="text-xl font-bold">{formData.title || 'Your Title Here'}</h3>
                  <p className="text-sm">{formData.subtitle || 'Your subtitle here'}</p>
                </div>
              ) : formData.imagePreview ? (
                <div className="rounded-xl overflow-hidden border" style={{ borderColor: dark ? COLORS.borderDark : COLORS.borderLight }}>
                  <img
                    src={formData.imagePreview}
                    alt="Preview"
                    className="w-full h-auto max-h-[150px] object-cover"
                  />
                </div>
              ) : (
                <div className="rounded-xl border-2 border-dashed p-4 text-center" style={{ borderColor: dark ? COLORS.borderDark : COLORS.borderLight }}>
                  <p className="text-xs" style={{ color: muted }}>Upload an image to see preview</p>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-50"
                style={{ background: COLORS.blue }}
              >
                {isSubmitting ? 'Saving...' : editingBanner ? 'Update Banner' : 'Add Banner'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-2.5 rounded-xl text-sm font-semibold border"
                style={{
                  borderColor: dark ? COLORS.borderDark : COLORS.borderLight,
                  color: muted,
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Banner List */}
      <div className="space-y-3">
        {banners.map((banner, index) => (
          <div
            key={banner._id}
            draggable
            onDragStart={() => handleDragStart(index)}
            onDragOver={handleDragOver}
            onDrop={() => handleDrop(index)}
            className={`rounded-2xl border p-4 transition-all ${!banner.isActive ? 'opacity-50' : ''}`}
            style={cardStyle}
          >
            <div className="flex items-start gap-4">
              {/* Drag Handle */}
              <div className="cursor-grab mt-1" style={{ color: muted }}>
                <GripVertical size={20} />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 flex-wrap mb-2">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ 
                    background: banner.isActive ? `${COLORS.green}22` : `${COLORS.red}22`,
                    color: banner.isActive ? COLORS.green : COLORS.red
                  }}>
                    {banner.isActive ? 'Active' : 'Hidden'}
                  </span>
                  <span className="text-[10px]" style={{ color: muted }}>Order: {banner.order + 1}</span>
                  {banner.isTextBanner && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: `${COLORS.amber}22`, color: COLORS.amber }}>
                      Text Banner
                    </span>
                  )}
                  {banner.imageUrl && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: `${COLORS.blue}22`, color: COLORS.blue }}>
                      Image
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-4">
                  {!banner.isTextBanner && banner.imageUrl ? (
                    <img
                      src={banner.imageUrl}
                      alt={banner.title || 'Banner'}
                      className="h-16 w-32 rounded-lg object-cover"
                    />
                  ) : banner.isTextBanner ? (
                    <div
                      className="h-16 w-32 rounded-lg flex items-center justify-center text-xs font-bold"
                      style={{ background: banner.bgColor || '#3B82F6', color: banner.textColor || '#FFFFFF' }}
                    >
                      {banner.title || 'Text Banner'}
                    </div>
                  ) : null}
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm truncate" style={{ color: textColor }}>
                      {banner.title || 'Untitled Banner'}
                    </div>
                    {banner.subtitle && (
                      <div className="text-xs truncate" style={{ color: muted }}>{banner.subtitle}</div>
                    )}
                    {banner.link && (
                      <div className="text-[10px] truncate" style={{ color: COLORS.blue }}>{banner.link}</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-1.5">
                <button
                  onClick={() => handleEdit(banner)}
                  className="p-1.5 rounded-lg hover:bg-black/5"
                  style={{ color: COLORS.blue }}
                >
                  <Edit2 size={16} />
                </button>
                <button
                  onClick={() => handleDelete(banner._id)}
                  className="p-1.5 rounded-lg hover:bg-black/5"
                  style={{ color: COLORS.red }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}

        {banners.length === 0 && !showForm && (
          <div className="rounded-2xl border p-8 text-center" style={cardStyle}>
            <ImageIcon size={32} style={{ color: muted }} className="mx-auto mb-3" />
            <p className="text-sm" style={{ color: muted }}>No banners yet. Add your first banner!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BannerManager;