import styles from './Sidebar.module.css';
import { useFabric } from '../canvas/FabricContext';
import { useEffect, useRef, useState } from 'react';
import { useEditorStore } from '@/store/editorStore';
import Layers from './layers/Layers';
import { AlignCenter, AlignJustify, AlignLeft, AlignRight, Bold, ChevronDown, Italic, Strikethrough, Underline } from 'lucide-react';
import { applyGradientOrColor, dropdownToggle, editorConfig, fitCanvas, getActiveObject, getActiveObjects, getColorFromObject } from '../../helper';
import { Slider, Switch, Tooltip } from '@mui/material';
import Fonts from './fonts/Fonts';
import PxColorPicker from '../colorpicker/ColorPicker';
import Common from './properties/Common';
import Shadow from './properties/Shadow';
import ImageProps from './properties/ImageProps';
import FilterControls from './properties/FilterControls';
import SvgProps from './properties/SvgProps';
import { debounce } from "lodash";
import Uploads from './uploads/Uploads';
import Media from './media/Media';
import tinycolor from "tinycolor2";
import { setIsUndoRedo } from '../toolbar/UndoRedo';
const RightSidebar = () => {
    const canvas = useFabric();
    const store = useEditorStore((state) => state);
    const {
        activeProperty,
        setActiveProperty,
        colorPicker,
        updateColorPicker,
        setDesignKey,
        design
    } = store
    const { activeObject = {}, setActiveObject, saveCanvasNewHistory, saveCanvasOldHistory } = window?.ImageEditor || {};
    const {
        fontWeight,
        fontSize,
        opacity,
        lineHeight,
        charSpacing,
        textAlign,
        fontStyle,
        underline,
        linethrough,
        strokeStatus,
        strokeWidth,
    } = activeObject || {}
    const [activeTab, setActiveTab] = useState('edit');
    const [activeEditTab, setActiveEditTab] = useState('bgColor');
    const [activeTab2, setActiveTab2] = useState('bgUpload');
    const [fontSizeList, setFontSizeList] = useState([10, 11, 12, 13, 14, 15, 16, 20, 24, 32, 36, 40, 48, 64, 96, 128]);

    const [fontWeightList, setFontWeightList] = useState([
        100, 200, 300, 400, 500, 600, 700, 800, 900
    ]);

    const fontWeightSelectRef = useRef(null);
    useEffect(() => {
        updateColorPicker({ status: false, prop_type: 'fill' });
    }, []);
    const changeOpacity = (e) => {
        if (e.target.value >= 0 && e.target.value <= 100) {
            setActiveObject((prev) => ({ ...prev, opacity: e.target.value / 100 }));
            const obj = getActiveObject(canvas);
            if (canvas && obj) {
                obj.set({
                    opacity: e.target.value / 100
                });
                canvas.requestRenderAll();
            }
        }
    }

    const changeFontWeight = (weight) => {
        setActiveObject((prev) => ({ ...prev, fontWeight: weight }));
        fontWeightSelectRef?.current && fontWeightSelectRef?.current.removeAttribute('dd-status');
        const obj = getActiveObject(canvas);
        if (canvas && obj) {
            obj.set({
                fontWeight: weight
            });
            canvas.requestRenderAll();
        }
    }
    const changeFontSize = (size) => {
        setActiveObject((prev) => ({ ...prev, fontSize: size }));
        const obj = getActiveObject(canvas);
        if (canvas && obj) {
            obj.set({
                fontSize: size
            });
            canvas.requestRenderAll();
        }
    }
    const updateObjectProps = async (type, value) => {
        setActiveObject((prev) => ({ ...prev, [type]: value }));
        if (!canvas) return;
        const objs = getActiveObjects(canvas);
        if (objs.length > 0) {
            objs.forEach((obj) => {
                obj.set({ [type]: value });
            });
            canvas.requestRenderAll();
        }
        return Promise.resolve(); // ensures it's awaitable
    };
    const [fill, setFill] = useState("");
    const [stroke, setStroke] = useState("");
    const [shadow, setShadow] = useState("");
    const [bgColor, setBgColor] = useState("");
    const [height, setHeight] = useState(0);
    const [width, setWidth] = useState(0);
    const normalizeColor = (color, fallback = "#FFFFFFFF") => {
        if (!color) return fallback;
        if (typeof color === "string" && color.includes("gradient")) { return color; }
        const t = tinycolor(color);
        if (!t.isValid()) return fallback;
        const { r, g, b, a } = t.toRgb();
        const toHex = (n) => n.toString(16).padStart(2, "0");
        return `#${toHex(r)}${toHex(g)}${toHex(b)}${toHex(Math.round(a * 255))}`;
    };


    useEffect(() => {
        let obj = getActiveObject(canvas);
        if (!canvas || !obj) return;
        if (obj.type === "group" || obj.type === "activeSelection") { obj = obj._objects?.[0] || obj; }
        updateColorPicker({ status: false, });
        setActiveProperty('default');
        setFill(normalizeColor(getColorFromObject(obj, "#FFFFFF", "fill")));
        setStroke(normalizeColor(getColorFromObject(obj, "#222222", "stroke")));
        setShadow(normalizeColor(getColorFromObject(obj, "#222222", "shadow")));
        setBgColor(normalizeColor(getColorFromObject(obj, "#FFFFFF00", "bg_color")));
        if (activeObject?.canvasFrame) {
            setHeight(activeObject.height);
            setWidth(activeObject.width);
        }
        saveCanvasOldHistory?.();
    }, [activeObject?.id || ""]);

    const clrOpenType = colorPicker.prop_type;
    const color =
        clrOpenType === "fill"
            ? fill
            : clrOpenType === "stroke"
                ? stroke
                : clrOpenType === "shadow"
                    ? shadow
                    : bgColor;

    const isChangingColorRef = useRef(false);

    const saveCanvasNewHistoryRef = useRef(null);
    useEffect(() => { saveCanvasNewHistoryRef.current = saveCanvasNewHistory; }, [activeObject]);

    const commitColorChange = useRef(
        debounce(() => {
            if (isChangingColorRef.current) {
                saveCanvasNewHistoryRef.current();
                // console.log("✅ committed changes");
                isChangingColorRef.current = false;
            }
        }, 500)
    ).current;
    const setColor = (newColor) => {
        let obj = getActiveObject(canvas);
        if (!obj) return;
        // ✅ normalize incoming color
        // console.log("newColor", newColor)
        const normalized = normalizeColor(newColor);
        // console.log("normalized", normalized)
        if (!isChangingColorRef.current) {
            saveCanvasOldHistory();
            isChangingColorRef.current = true;
        }
        switch (clrOpenType) {
            case "fill":
                setFill(normalized);
                applyGradientOrColor(obj, normalized, "fill", canvas);
                break;
            case "stroke":
                setStroke(normalized);
                applyGradientOrColor(obj, normalized, "stroke", canvas);
                break;
            case "shadow":
                setShadow(normalized);
                applyGradientOrColor(obj, normalized, "shadow", canvas);
                break;
            case "bg_color":
                setBgColor(normalized);
                applyGradientOrColor(obj, normalized, "bg_color", canvas);
                break;
            default:
                break;
        }

        commitColorChange();
    };


    const handleResize = (e) => {
        e.preventDefault();
        setIsUndoRedo(true);
        if (!canvas) return;
        const frame = canvas.getObjects().find((obj) => obj.canvasFrame);
        if (frame) {
            const newWidth = parseInt(width.toString().replace("px", ""), 10);
            const newHeight = parseInt(height.toString().replace("px", ""), 10);
            frame.set({
                width: newWidth,
                height: newHeight,
            });
            frame.setCoords();
            canvas.getObjects().forEach((obj) => {
                if (!obj.canvasFrame && obj.clipPath) {
                    obj.clone((clonedObj) => {
                        const newClip = frame;
                        newClip.set({ absolutePositioned: true });
                        clonedObj.clipPath = newClip;
                        editorConfig.customData.forEach(prop => {
                            if (obj[prop] !== undefined) clonedObj[prop] = obj[prop];
                        });
                        clonedObj.setCoords();
                        canvas.remove(obj);
                        canvas.add(clonedObj);
                    }, editorConfig.customData);
                }
            });
            canvas.requestRenderAll();
            canvas.requestRenderAll();
            setDesignKey("dimension", {
                ...design.dimension,
                width: newWidth,
                height: newHeight,
            });
            setIsUndoRedo(false);
        }
        fitCanvas(canvas, store);
    };



    return (
        <div className={`${styles.sidebar_wrapper} ${styles.right}`}>
            <div className={styles.sidebar_tab_wrapper}>
                <div className={`${styles.sidebar_tab_item} ${activeTab == 'edit' ? styles.active : ''}`} onClick={() => setActiveTab('edit')}>Edit</div>
                <div className={`${styles.sidebar_tab_item} ${activeTab == 'layers' ? styles.active : ''}`} onClick={() => setActiveTab('layers')}>Layers</div>
            </div>
            <div className={styles.sidebar_body}>
                <div style={{ display: activeObject?.canvasFrame && activeTab != 'layers' && !colorPicker.status ? "block" : "none" }}>
                    <div className="px_pils_tab_wrap">
                        <div
                            className={`px_pils_tab_item ${activeEditTab === 'bgColor' ? 'active' : ''}`}
                            onClick={() => setActiveEditTab('bgColor')}
                        >
                            BG Color
                        </div>
                        <div
                            className={`px_pils_tab_item ${activeEditTab === 'bgImage' ? 'active' : ''}`}
                            onClick={() => setActiveEditTab('bgImage')}
                        >
                            BG Image
                        </div>
                    </div>
                    <div style={{ display: activeEditTab === 'bgColor' ? "block" : "none" }} className='px_input_wrapper with_icon px_color_picker_input' onClick={() => {
                        updateColorPicker({
                            status: true,
                            prop_type: 'fill',
                        });
                    }}>
                        <label>BG Color</label>
                        <div className='px_input_inner'>
                            <div className='px_input_icon'>
                                <div id="pxj_color_preview_fill" style={{ background: fill }} className='color_preview'></div>
                            </div>
                            <input id="pxj_color_text_fill" value={fill} readOnly className='px_input' type="text" />
                        </div>
                    </div>
                    <div style={{ display: activeEditTab === 'bgImage' ? "block" : "none" }}>
                        <ul className="px_editor_radio_btn_list">
                            <li className={`px_editor_radio_btn_item ${activeTab2 === 'bgUpload' ? 'active' : ''}`} onClick={() => setActiveTab2('bgUpload')}>Uploads</li>
                            <li className={`px_editor_radio_btn_item ${activeTab2 === 'bgLibrary' ? 'active' : ''}`} onClick={() => setActiveTab2('bgLibrary')}>Library</li>
                        </ul>
                        <div style={{ display: activeTab2 === 'bgUpload' ? "block" : "none" }}> <Uploads callFor='background' /></div>
                        <div style={{ display: activeTab2 === 'bgLibrary' ? "block" : "none" }}> <Media callFor='background' /></div>
                    </div>
                    <div className='px_input_wrapper_list mt-10'>
                        <div className='px_input_wrapper'>
                            <label>Width</label>
                            <div className='px_input_inner'>
                                <input className='px_input' type="number" value={width} onChange={(e) => setWidth(e.target.value)} />
                            </div>
                        </div>
                        <div className='px_input_wrapper'>
                            <label>Height</label>
                            <div className='px_input_inner'>
                                <input className='px_input' type="number" value={height} onChange={(e) => setHeight(e.target.value)} />
                            </div>
                        </div>
                    </div>
                    <button className='px_btn' onClick={handleResize}>Resize</button>
                </div>
                {activeTab == 'layers' && <Layers />}
                {(activeTab == 'edit' && activeObject) &&
                    <>
                        <div>
                            <>
                                {activeProperty == 'default' &&
                                    <>
                                        {!colorPicker.status ?
                                            <>
                                                {(activeObject && !activeObject.canvasFrame) ?
                                                    <>
                                                        <Common canvas={canvas} activeObject={activeObject} />
                                                    </> : null
                                                }
                                                {activeObject.type == "textbox" ?
                                                    <>
                                                        <Fonts setFontWeightList={setFontWeightList} changeFontWeight={changeFontWeight} />
                                                        <div className='px_input_wrapper_list'>
                                                            <div className='px_input_wrapper input_with_dd'>
                                                                <label>Size</label>
                                                                <div className='px_input_inner'>
                                                                    <input type="number" className='px_input' value={fontSize} onChange={(e) => changeFontSize(e.target.value)} />
                                                                    <div className={`px_select`}>
                                                                        <div className={`px_select_toggle`} onClick={(e) => dropdownToggle(e)}>
                                                                            <span className={styles.px_select_toggle_arrow}><ChevronDown /></span>
                                                                        </div>
                                                                        <div className={`px_select_dropdown`}>
                                                                            {fontSizeList.map((option, index) => (
                                                                                <div className={`${`px_select_item`} ${fontSize == option ? 'active' : ''}`} key={index} onClick={() => changeFontSize(option)}>
                                                                                    {option?.label ? option?.label : option}
                                                                                </div>
                                                                            ))}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div className='px_input_wrapper'>
                                                                <label>Font Weight</label>
                                                                <div className={`px_select`} ref={fontWeightSelectRef}>
                                                                    <div className={`px_select_toggle`} onClick={(e) => dropdownToggle(e)}>
                                                                        {fontWeight}
                                                                        <span className={styles.px_select_toggle_arrow}><ChevronDown /></span>
                                                                    </div>
                                                                    <div className={`px_select_dropdown`}>
                                                                        {fontWeightList.length == 0 ?
                                                                            <>
                                                                                <div
                                                                                    className={`${`px_select_item`} ${fontWeight == 400 ? 'active' : ''}`}
                                                                                    onClick={() => changeFontWeight(400)}
                                                                                >
                                                                                    400
                                                                                </div>
                                                                            </> : null
                                                                        }
                                                                        {fontWeightList.map((weight) => (
                                                                            <div
                                                                                key={weight}
                                                                                className={`${`px_select_item`} ${fontWeight == (weight === "regular" ? 400 : weight) ? 'active' : ''}`}
                                                                                onClick={() => changeFontWeight(weight === "regular" ? 400 : weight)}
                                                                            >
                                                                                {weight === "regular" ? "400" : weight}
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        {/* <div className={styles.sidebar_divider}></div> */}

                                                        <div className="px_input_wrapper_list">
                                                            <div className='px_input_wrapper with_icon px_color_picker_input' onClick={() => {
                                                                updateColorPicker({
                                                                    status: true,
                                                                    prop_type: 'fill',
                                                                });
                                                            }}>
                                                                <label>Color</label>
                                                                <div className='px_input_inner'>
                                                                    <div className='px_input_icon'>
                                                                        <div id="pxj_color_preview_fill" style={{ background: fill }} className='color_preview'></div>
                                                                    </div>
                                                                    <input id="pxj_color_text_fill" value={fill} readOnly className='px_input' type="text" />
                                                                </div>
                                                            </div>
                                                            <div className='px_input_wrapper with_icon px_color_picker_input' onClick={() => {
                                                                updateColorPicker({
                                                                    status: true,
                                                                    prop_type: 'bg_color',
                                                                });
                                                            }}>
                                                                <label>BG Color</label>
                                                                <div className='px_input_inner'>
                                                                    <div className='px_input_icon'>
                                                                        <div id="pxj_color_preview_bg_color" style={{ background: bgColor }} className='color_preview'></div>
                                                                    </div>
                                                                    <input id="pxj_color_text_bg_color" value={bgColor} className='px_input' type="text" readOnly />
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className='px_input_wrapper'>
                                                            <label>Style</label>
                                                            <div className='px_icon_btn_list'>
                                                                <Tooltip title="Bold" placement='top' arrow disableInteractive>
                                                                    <div className={`px_icon_btn ${(fontWeight == 700) ? 'active' : ''}`} onClick={() => {
                                                                        saveCanvasOldHistory()
                                                                        if (fontWeight == 700) {
                                                                            setActiveObject((prev) => ({ ...prev, fontWeight: 400 }));
                                                                        } else {
                                                                            setActiveObject((prev) => ({ ...prev, fontWeight: 700 }));
                                                                        }
                                                                        const obj = getActiveObject(canvas);
                                                                        if (canvas && obj) obj?.set({
                                                                            fontWeight: (fontWeight == 700) ? 400 : 700
                                                                        });
                                                                        canvas?.requestRenderAll();
                                                                        saveCanvasNewHistory()
                                                                    }}><Bold /></div>
                                                                </Tooltip>
                                                                <Tooltip title="Italic" placement='top' arrow disableInteractive>
                                                                    <div className={`px_icon_btn ${fontStyle == "italic" ? 'active' : ''}`} onClick={() => {
                                                                        saveCanvasOldHistory()
                                                                        updateObjectProps("fontStyle", fontStyle == "italic" ? "normal" : "italic");
                                                                        saveCanvasNewHistory()
                                                                    }}><Italic /></div>
                                                                </Tooltip>
                                                                <Tooltip title="Underline" placement='top' arrow disableInteractive>
                                                                    <div className={`px_icon_btn ${underline ? 'active' : ''}`} onClick={() => {
                                                                        saveCanvasOldHistory()
                                                                        updateObjectProps("underline", !underline)
                                                                        saveCanvasNewHistory()
                                                                    }}><Underline /></div>
                                                                </Tooltip>
                                                                <Tooltip title="Strikethrough" placement='top' arrow disableInteractive>
                                                                    <div className={`px_icon_btn ${linethrough ? 'active' : ''}`} onClick={() => {
                                                                        saveCanvasOldHistory()
                                                                        updateObjectProps("linethrough", !linethrough);
                                                                        saveCanvasNewHistory()
                                                                    }}><Strikethrough /></div>
                                                                </Tooltip>
                                                            </div>
                                                        </div>
                                                        <div className='px_input_wrapper'>
                                                            <label>Opacity</label>
                                                            <div className='px_slider_input_wrapper'>
                                                                <div className='px_si_input'>
                                                                    <input type="number" value={opacity * 100} onChange={(e) => {
                                                                        changeOpacity(e)
                                                                    }} onBlur={() => saveCanvasOldHistory()} />
                                                                </div>
                                                                <div className='px_slider'>
                                                                    <Slider
                                                                        step={1}
                                                                        value={parseInt(opacity * 100)}
                                                                        min={0}
                                                                        max={100}
                                                                        onChange={(e) => {
                                                                            changeOpacity(e)
                                                                        }
                                                                        }
                                                                        onChangeCommitted={() => saveCanvasNewHistory()}
                                                                    />
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className='px_input_wrapper'>
                                                            <label>Line Height</label>
                                                            <div className='px_slider_input_wrapper'>
                                                                <div className='px_si_input'>
                                                                    <input type="text" value={`${lineHeight}`} onChange={(e) => {
                                                                        if (e.target.value >= 0.1 && e.target.value <= 10) {
                                                                            updateObjectProps('lineHeight', e.target.value);
                                                                        }

                                                                    }} onBlur={() => saveCanvasOldHistory()} />
                                                                </div>
                                                                <div className='px_slider'>
                                                                    <Slider
                                                                        step={0.1}
                                                                        value={lineHeight}
                                                                        min={0.1}
                                                                        max={10}
                                                                        onChange={(e) => {
                                                                            if (e.target.value >= 0.1 && e.target.value <= 10) {
                                                                                updateObjectProps('lineHeight', e.target.value);
                                                                            }
                                                                        }}
                                                                        onChangeCommitted={() => saveCanvasNewHistory()}
                                                                    />
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className='px_input_wrapper'>
                                                            <label>Letter Spacing</label>
                                                            <div className='px_slider_input_wrapper'>
                                                                <div className='px_si_input'>
                                                                    <input type="text" value={`${charSpacing}`} onChange={(e) => {
                                                                        if (e.target.value >= -500 && e.target.value <= 500) {
                                                                            updateObjectProps('charSpacing', e.target.value);
                                                                        }
                                                                    }} onBlur={() => saveCanvasOldHistory()} />
                                                                </div>
                                                                <div className='px_slider'>
                                                                    <Slider
                                                                        step={1}
                                                                        value={charSpacing}
                                                                        min={-500}
                                                                        max={500}
                                                                        onChange={(e) => {
                                                                            if (e.target.value >= -500 && e.target.value <= 500) {
                                                                                updateObjectProps('charSpacing', e.target.value);
                                                                            }
                                                                        }}
                                                                        onChangeCommitted={() => saveCanvasNewHistory()}
                                                                    />
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className='px_input_wrapper'>
                                                            <label>Paragraph</label>
                                                            <div className='px_icon_btn_list'>
                                                                <Tooltip title="Align Left" placement='top' arrow disableInteractive>
                                                                    <div className={`px_icon_btn ${textAlign == 'left' ? 'active' : ''}`} onClick={async () => {
                                                                        saveCanvasOldHistory()
                                                                        await updateObjectProps("textAlign", "left")
                                                                        saveCanvasNewHistory()
                                                                    }}><AlignLeft strokeWidth={3} absoluteStrokeWidth={true} /></div>
                                                                </Tooltip>
                                                                <Tooltip title="Align Center" placement='top' arrow disableInteractive>
                                                                    <div className={`px_icon_btn ${textAlign == 'center' ? 'active' : ''}`} onClick={async () => {
                                                                        saveCanvasOldHistory()
                                                                        await updateObjectProps("textAlign", "center");
                                                                        saveCanvasNewHistory()
                                                                    }}><AlignCenter strokeWidth={3} absoluteStrokeWidth={true} /></div>
                                                                </Tooltip>
                                                                <Tooltip title="Align Right" placement='top' arrow disableInteractive>
                                                                    <div className={`px_icon_btn ${textAlign == 'right' ? 'active' : ''}`} onClick={async () => {
                                                                        saveCanvasOldHistory()
                                                                        await updateObjectProps("textAlign", "right")
                                                                        saveCanvasNewHistory()
                                                                    }}><AlignRight strokeWidth={3} absoluteStrokeWidth={true} /></div>
                                                                </Tooltip>
                                                                <Tooltip title="Align Justify" placement='top' arrow disableInteractive>
                                                                    <div className={`px_icon_btn ${textAlign == 'justify' ? 'active' : ''}`} onClick={async () => {
                                                                        saveCanvasOldHistory()
                                                                        await updateObjectProps("textAlign", "justify")
                                                                        saveCanvasNewHistory()
                                                                    }}><AlignJustify strokeWidth={3} absoluteStrokeWidth={true} /></div>
                                                                </Tooltip>
                                                            </div>
                                                        </div>


                                                    </> : null
                                                }
                                                {activeObject.type == "image" ? <ImageProps canvas={canvas} activeObject={activeObject} /> : null}
                                                {activeObject.isPxSvg ? <SvgProps canvas={canvas} activeObject={activeObject} /> : null}
                                                {(activeObject && !activeObject.canvasFrame) ?
                                                    <>
                                                        {/* Border Start */}
                                                        <div className={`px_big_switch_wrapper ${strokeStatus ? 'active' : ''}`} onClick={() => {
                                                            saveCanvasOldHistory()
                                                            setActiveObject((prev) => ({ ...prev, strokeStatus: !strokeStatus }));
                                                            updateObjectProps('strokeWidth', strokeStatus ? 0 : 1);
                                                            if (!strokeStatus) {
                                                                updateObjectProps('stroke', "#222222");
                                                            }
                                                            saveCanvasNewHistory()
                                                        }} style={{ marginBottom: 20 }} onBlur={() => saveCanvasOldHistory()}>
                                                            <label>Border</label>
                                                            <Switch checked={!!strokeStatus} size="small" />
                                                        </div>
                                                        {strokeStatus ?
                                                            <>
                                                                <div className='px_input_wrapper with_icon px_color_picker_input'>
                                                                    <label>Border Color</label>
                                                                    <div className='px_input_inner' onClick={() => {
                                                                        updateColorPicker({
                                                                            status: true,
                                                                            prop_type: 'stroke',
                                                                        });
                                                                    }}>
                                                                        <div className='px_input_icon'>
                                                                            <div id="pxj_color_preview_stroke" style={{ background: stroke }} className='color_preview'></div>
                                                                        </div>
                                                                        <input id="pxj_color_text_stroke" value={stroke} readOnly className='px_input' type="text" />
                                                                    </div>
                                                                </div>
                                                                <div className='px_input_wrapper'>
                                                                    <label>Border Width</label>
                                                                    <div className='px_slider_input_wrapper'>
                                                                        <div className='px_si_input'>
                                                                            <input
                                                                                type="number"
                                                                                step="0.1"
                                                                                value={strokeWidth}
                                                                                onChange={(e) => {
                                                                                    let val = parseFloat(e.target.value);
                                                                                    if (val >= 0.1 && val <= 10) {
                                                                                        saveCanvasOldHistory()
                                                                                        val = parseFloat(val.toFixed(1)); // force 1 decimal
                                                                                        updateObjectProps('strokeWidth', val);
                                                                                    }
                                                                                }}
                                                                                onBlur={() => saveCanvasNewHistory()}
                                                                            />
                                                                        </div>
                                                                        <div className='px_slider'>
                                                                            <Slider
                                                                                step={0.1}
                                                                                value={strokeWidth}
                                                                                min={0}
                                                                                max={20}
                                                                                onChange={(e) => {
                                                                                    let val = parseFloat(e.target.value);
                                                                                    if (val >= 0 && val <= 20) {
                                                                                        saveCanvasOldHistory()
                                                                                        val = parseFloat(val.toFixed(1));
                                                                                        updateObjectProps('strokeWidth', val);
                                                                                    }
                                                                                }}
                                                                                onChangeCommitted={() => saveCanvasNewHistory()}
                                                                            />
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </> : null
                                                        }
                                                        {/* Border End */}
                                                        <Shadow canvas={canvas} shadow={shadow} />
                                                        {/* Shadow End */}
                                                    </> : null
                                                }
                                            </>
                                            :
                                            <>
                                                {/* Color picker tab start */}
                                                <PxColorPicker value={color} onChange={(newColor) => setColor(newColor)} />
                                                {/* Color picker tab end */}
                                            </>
                                        }
                                    </>
                                }
                                {activeProperty == 'filters' &&
                                    <>
                                        <FilterControls canvas={canvas} activeObj={activeObject} />
                                    </>
                                }
                            </>
                            {/* Content for Background Image */}

                        </div>

                    </>
                }
            </div>
        </div>
    );
}

export default RightSidebar;