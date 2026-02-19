import { useEffect, useState } from 'react';
import ColorPickerGredient from 'react-best-gradient-color-picker';
import { useEditorStore } from '@/store/editorStore';
import { ArrowLeft } from 'lucide-react';

// Custom color presets for the color picker
const COLOR_PRESETS = [
    '#FF5733', '#33FF57', '#3357FF', '#FF33A1', '#F5E1A6',
    '#A6A1F5', '#666666', '#E0E0E0', '#FFFFFF', '#000000',
    '#808000', '#8B4513', '#20B2AA', '#B0C4DE', '#1E90FF',
    '#0077B6', '#A4893D', '#800000', '#FFD700', '#E60000',
];
const PxColorPicker = ({ value, onChange }) => {

    const { updateColorPicker, colorPicker } = useEditorStore((state) => state);

    const [hideGradient, setHideGradient] = useState(false);
    const [hideRgba, setHideRgba] = useState(false);
    useEffect(() => {
        const cpType = colorPicker.prop_type;
        setHideGradient(cpType === 'shadow');
        setHideRgba(cpType === 'shadow');
    }, [])
    const handleBackClick = () => {
        updateColorPicker({ status: false });
    };
    return (
        <div className={`px_colorpicker_wrapper ${hideGradient ? 'hide_gradient' : ''} ${hideRgba ? 'hide_rgba' : ''}`}>
            <div className='px_back' onClick={handleBackClick}>
                <ArrowLeft size={18} /> Back
            </div>
            <ColorPickerGredient
                width={258}
                value={value || 'rgba(255,255,255,1)'}
                onChange={onChange}
                presets={COLOR_PRESETS}
                disableDarkMode={true}
            />
        </div>
    );
};

export default PxColorPicker;