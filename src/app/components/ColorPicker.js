import React, { useState, useRef, useEffect } from 'react'
import { HexAlphaColorPicker, HexColorPicker } from "react-colorful";
import "@/app/assets/css/colorpicker.css"
import { toast } from '@/utils/commanService';
const ColourPicker = ({ onBlur, colorVal: change, handleColorTheme: setchange }) => {
    const [style, setStyle] = useState({ top: 52 });
    const [openPicker, setOpenPicker] = useState(false);
    const wrapperRef = useRef(null);
    const pickerRef = useRef(null);
    const handleClickOutside2 = (event) => {
        if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
            if (pickerRef.current && !pickerRef.current.contains(event.target)) {
                setOpenPicker(false);
            }
        }
    }


    useEffect(() => {
        document.addEventListener('mousedown', handleClickOutside2);
        return () => { document.removeEventListener('mousedown', handleClickOutside2); };
    }, [openPicker]);
    const colors = [
        "#FF6B6B",  // Red Coral
        "#FFD93D",  // Bright Yellow
        "#6BCB77",  // Fresh Green
        "#4D96FF",  // Soft Blue
        "#843B62",  // Deep Plum
        "#F9A26C",  // Warm Peach
        "#38A3A5",  // Aqua Teal
        "#A66DD4",  // Lavender Purple
        "#FF9F1C",  // Vivid Orange
        "#2EC4B6",  // Turquoise Teal
        "#E71D36",  // Bold Red
        "#3A86FF",  // Sky Blue
        "#8338EC",  // Electric Purple
        "#FFBE0B"
    ];
    useEffect(() => {
        const checkPosition = () => {
            if (pickerRef.current) {
                const rect = wrapperRef.current.getBoundingClientRect();
                const pickerHeight = 265;  // your picker's height
                const spaceBelow = window.innerHeight - rect.bottom;
                if (spaceBelow > pickerHeight) {
                    setStyle({ top: 58, bottom: 'auto' });
                } else {
                    setStyle({ bottom: 58, top: 'auto' });
                }
            }
        };
        checkPosition();
        window.addEventListener('scroll', checkPosition);
        return () => window.removeEventListener('scroll', checkPosition);
    }, [openPicker]);

    const handleCopy = () => {
        console.log("running")
        navigator.clipboard.writeText(change)
            .then(() => {
                toast("Copied to the clipboard", true)
            })
            .catch((error) => {
            });
    };
    return (
        <div ref={wrapperRef} className='pu_color_picker_wrapper' onClick={() => { setOpenPicker(prev => true) }}>
            <div className="pu_color_picker_toggle"  >
                <span className=" pu_color_preview" style={{ backgroundColor: change }}></span>
                <span className="pu_color_name">{change}</span>
            </div>
            {
                openPicker ?
                    <div ref={pickerRef} className='color_picker_wrapper' style={{ left: -10, ...style }}>
                        <div className='color_picker_main'>
                            <HexColorPicker color={change} onChange={setchange} />
                        </div>
                        <div className='color_picker_input_wrapper'>
                            <input
                                type="text"
                                value={change}
                                onChange={(e) => setchange(e.target.value)}
                                className="color_picker_input"
                                placeholder="#RRGGBB"
                            />
                            <div onClick={handleCopy}>
                                <svg width={13} height={14} viewBox="0 0 15 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M11.5163 14.1395C11.471 14.6466 11.238 15.1185 10.8628 15.4627C10.4877 15.8069 9.99748 15.9985 9.48837 16H2.04651C1.50392 15.9994 0.983729 15.7836 0.600062 15.3999C0.216395 15.0163 0.000590947 14.4961 0 13.9535V5.02326C0.00150861 4.51415 0.193135 4.02397 0.537308 3.64882C0.88148 3.27367 1.35337 3.04062 1.86047 2.99535V10.9767C1.86145 11.8153 2.19499 12.6192 2.78791 13.2121C3.38084 13.805 4.18473 14.1385 5.02326 14.1395H11.5163ZM14.5116 4.09302V10.9767C14.511 11.5193 14.2952 12.0395 13.9116 12.4232C13.5279 12.8069 13.0077 13.0227 12.4651 13.0233H5.02326C4.48067 13.0227 3.96047 12.8069 3.57681 12.4232C3.19314 12.0395 2.97734 11.5193 2.97674 10.9767V2.04651C2.97734 1.50392 3.19314 0.983729 3.57681 0.600062C3.96047 0.216395 4.48067 0.000590947 5.02326 0H10.4186V3.53488C10.4186 3.84298 10.6687 4.09302 10.9767 4.09302H14.5116ZM11.5349 9.48837C11.5349 9.34034 11.4761 9.19838 11.3714 9.09371C11.2667 8.98904 11.1248 8.93023 10.9767 8.93023H6.51163C6.3636 8.93023 6.22164 8.98904 6.11696 9.09371C6.01229 9.19838 5.95349 9.34034 5.95349 9.48837C5.95349 9.6364 6.01229 9.77836 6.11696 9.88304C6.22164 9.98771 6.3636 10.0465 6.51163 10.0465H10.9767C11.1248 10.0465 11.2667 9.98771 11.3714 9.88304C11.4761 9.77836 11.5349 9.6364 11.5349 9.48837ZM11.5349 6.51163C11.5349 6.3636 11.4761 6.22164 11.3714 6.11696C11.2667 6.01229 11.1248 5.95349 10.9767 5.95349H6.51163C6.3636 5.95349 6.22164 6.01229 6.11696 6.11696C6.01229 6.22164 5.95349 6.3636 5.95349 6.51163C5.95349 6.65966 6.01229 6.80162 6.11696 6.90629C6.22164 7.01096 6.3636 7.06977 6.51163 7.06977H10.9767C11.1248 7.06977 11.2667 7.01096 11.3714 6.90629C11.4761 6.80162 11.5349 6.65966 11.5349 6.51163ZM11.5349 0.327442V2.97674H14.1842L11.5349 0.327442Z" fill={"#69767A"} />
                                </svg>
                            </div>
                        </div>
                        <div className='color_picker_select'>
                            {
                                colors.map((d, i) => {
                                    return <div
                                        key={i}
                                        style={{ background: d }}
                                        className='color_picker_colors'
                                        onClick={() => { setchange(d) }}
                                    >
                                    </div>
                                })
                            }
                        </div>
                    </div> : null
            }
        </div >
    )
}

export default ColourPicker