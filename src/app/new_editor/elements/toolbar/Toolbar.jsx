import { useEffect, useRef, useState } from 'react';
import { useFabric } from '../canvas/FabricContext';
import styles from './Toolbar.module.css';
import { getActiveObject, toolbarPossition } from '../../helper';
import { Tooltip } from '@mui/material';
import { Upload, ImagePlus, Shapes, SquareRoundCorner, AlignCenter, AlignLeft, AlignRight, AlignJustify, Underline, Type, Strikethrough, Bold, Italic, WandSparkles, Crop, SlidersHorizontal, Blend, Undo2, Redo2, WandSparklesIcon } from 'lucide-react';
import { useEditorStore } from '@/store/editorStore';
import Zoom from './Zoom';
import UndoRedo from './UndoRedo';


const Toolbar = () => {
    const canvas = useFabric();
    const store = useEditorStore((state) => state);
    const { activeObject, setActiveObject, saveCanvasNewHistory, saveCanvasOldHistory } = window?.ImageEditor || {};
    const {
        fontWeight,
        fontStyle,
        underline,
        linethrough,
    } = activeObject || {}
    useEffect(() => {
        toolbarPossition();
        store.setActiveTool("text");
    }, []);
    const undoRedoRef = useRef()
    const updateObjectProps = (type, value) => {
        if (canvas) {
            undoRedoRef.current.handleSelect()
            setActiveObject((prev) => ({ ...prev, [type]: value }));
            const obj = getActiveObject(canvas);
            if (obj) {
                obj.set({
                    [type]: value,
                });
                canvas.requestRenderAll();
            }
            undoRedoRef.current.handleModify()
        }
    }
    return (
        <div id="toolbarWrapper" className={styles.toolbar_wrapper}>
            <div className={styles.toolbar_inner}>
                <div className={styles.toolbar_list}>
                    <div className={`${styles.toolbar_item} ${store.activeTool == "text" && styles.active}`} onClick={() => {
                        store.setActiveTool("text");
                    }}>
                        <Type />
                        <p>Text</p>
                    </div>

                    <div className={`${styles.toolbar_item} ${store.activeTool == "elements" && styles.active}`} onClick={() => {
                        store.setActiveTool("elements");
                    }}>
                        <Shapes />
                        <p>Elements</p>
                    </div>

                    <div className={`${styles.toolbar_item} ${store.activeTool == "media" && styles.active}`} onClick={() => {
                        store.setActiveTool("media");
                    }}>
                        <ImagePlus />
                        <p>Images</p>
                    </div>

                    <div className={`${styles.toolbar_item} ${store.activeTool == "uploads" && styles.active}`} onClick={() => {
                        store.setActiveTool("uploads");
                    }}>
                        <Upload />
                        <p>Uploads</p>
                    </div>

                    <div className={`${styles.toolbar_item} ${store.activeTool == "ai_create" && styles.active}`} onClick={() => {
                        store.setActiveTool("ai_create");
                    }}>
                        <WandSparklesIcon />
                        <p>AI Create</p>
                    </div>

                    {/* <div className={`${styles.toolbar_item} ${store.activeTool == "drawing" && styles.active}`} onClick={() => {
                        store.setActiveTool("drawing");
                    }}>
                        <Brush />
                        <p>Drawing</p>
                    </div> */}

                    {/* <div className={styles.divider} style={{margin: '0 6px'}}></div> */}

                    {/* <Tooltip title="Edit Color" placement='top' arrow disableInteractive>
                        <div className={`${styles.toolbar_item} ${styles.color_picker} ${store.activeTool == "color_picker" && styles.active}`}>
                            <div id="px_color_picker_preview" className={`${styles.toolbar_color} px_dropdown_toggle`} onClick={() => {
                                store.setActiveTool("color_picker");
                            }}></div>
                        </div>
                    </Tooltip> */}
                </div>

            </div>

            <div className={styles.toolbar_inner_properties}>
                <div className={styles.toolbar_list}>
                    {(activeObject !== null && activeObject.type == "textbox") &&
                        <>
                            <Tooltip title="Align Left" placement='top' arrow disableInteractive>
                                <div className={styles.toolbar_item} onClick={() => updateObjectProps("textAlign", "left")} >
                                    <AlignLeft />
                                </div>
                            </Tooltip>
                            <Tooltip title="Align Center" placement='top' arrow disableInteractive>
                                <div className={styles.toolbar_item} onClick={() => updateObjectProps("textAlign", "center")}>
                                    <AlignCenter />
                                </div>
                            </Tooltip>
                            <Tooltip title="Align Right" placement='top' arrow disableInteractive>
                                <div className={styles.toolbar_item} onClick={() => updateObjectProps("textAlign", "right")}>
                                    <AlignRight />
                                </div>
                            </Tooltip>
                            <Tooltip title="Align Justify" placement='top' arrow disableInteractive>
                                <div className={styles.toolbar_item} onClick={() => updateObjectProps("textAlign", "justify")}>
                                    <AlignJustify />
                                </div>
                            </Tooltip>
                            <div className={styles.divider}></div>
                            <Tooltip title="Bold" placement='top' arrow disableInteractive>
                                <div className={styles.toolbar_item} onClick={() => {
                                    undoRedoRef.current.handleSelect()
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
                                    undoRedoRef.current.handleModify()
                                }}>
                                    <Bold />
                                </div>
                            </Tooltip>
                            <Tooltip title="Italic" placement='top' arrow disableInteractive>
                                <div className={styles.toolbar_item} onClick={() => updateObjectProps("fontStyle", fontStyle == "italic" ? "normal" : "italic")}>
                                    <Italic />
                                </div>
                            </Tooltip>
                            <Tooltip title="Underline" placement='top' arrow disableInteractive>
                                <div className={styles.toolbar_item} onClick={() => updateObjectProps("underline", !underline)}>
                                    <Underline />
                                </div>
                            </Tooltip>
                            <Tooltip title="Strikethrough" placement='top' arrow disableInteractive>
                                <div className={styles.toolbar_item} onClick={() => updateObjectProps("linethrough", !linethrough)}>
                                    <Strikethrough />
                                </div>
                            </Tooltip>
                            {/* <Tooltip title="Rewrite" placement='top' arrow disableInteractive>
                                <div className={styles.toolbar_item}>
                                    <WandSparkles />
                                </div>
                            </Tooltip> */}
                        </>
                    }

                    {(activeObject !== null && activeObject.type == "image") &&
                        <>
                            {/* <Tooltip title="Corner Radius" placement='top' arrow disableInteractive>
                                <div className={styles.toolbar_item}>
                                    <SquareRoundCorner />
                                </div>
                            </Tooltip>
                            <Tooltip title="Crop" placement='top' arrow disableInteractive>
                                <div className={styles.toolbar_item}>
                                    <Crop />
                                </div>
                            </Tooltip>
                            <Tooltip title="Filters" placement='top' arrow disableInteractive>
                                <div className={styles.toolbar_item}>
                                    <Blend />
                                </div>
                            </Tooltip> */}
                            <Tooltip title="Filters" placement='top' arrow disableInteractive>
                                <div className={styles.toolbar_item} onClick={() => store.setActiveProperty('filters')}>
                                    <SlidersHorizontal />
                                </div>
                            </Tooltip>
                        </>
                    }
                </div>
                <div className={styles.toolbar_right_actions}>
                    <UndoRedo ref={undoRedoRef} />
                    <div className={styles.divider}></div>
                    <Zoom />
                </div>
            </div>
        </div>
    );
}

export default Toolbar;