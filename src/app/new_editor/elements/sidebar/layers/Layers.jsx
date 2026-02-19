import { useEffect, useRef, useState } from 'react';
import { useFabric } from "../../canvas/FabricContext";
import styles from './Layers.module.css';
import Sortable from 'sortablejs';
import { CircleOff, Eye, EyeOff, Folder, GripVertical, Image, Lock, LockOpen, Shapes, Type } from 'lucide-react';
import { Tooltip } from '@mui/material';
import { lockUnlockObject, showHideObject } from '@/app/new_editor/helper';

const Layers = () => {
    const canvas = useFabric();
    const [layers, setLayers] = useState([]);
    const layersRef = useRef(null);
    const { activeObject } = window?.ImageEditor || {};
    const [selectedLayerIds, setSelectedLayerIds] = useState([]);

    useEffect(() => {
        if (canvas) {
            let objects = canvas.getObjects().reverse();
            setLayers(objects.filter(o => o.canvasFrame !== true));

            canvas.on('mouse:down', function (option) {
                if (!option.target) {
                    setSelectedLayerIds([]);
                }
            });
            canvas.on('selection:created', function (d) {
                if (!d.selected) {
                    return;
                }
                let ids = [];
                d.selected.map(obj => {
                    ids.push(obj.id);
                    setSelectedLayerIds(ids);
                    isActive(obj.id);
                });
            });

            canvas.on('object:added', function (d) {
                if (!d.target) {
                    return;
                }
                let objects = canvas.getObjects().reverse();
                setLayers(objects.filter(o => o.canvasFrame !== true));
            });
            canvas.on('object:removed', function (d) {
                if (!d.target) {
                    return;
                }
                let objects = canvas.getObjects().reverse();
                setLayers(objects.filter(o => o.canvasFrame !== true));
            });

            if (layersRef.current) {
                const sortable = new Sortable.create(layersRef.current, {
                    animation: 300,
                    //handle: pageItemRef.current,
                    filter: "[ignore='true']",
                    easing: "cubic-bezier(0.65, 0.05, 0.36, 1)",
                    forceFallback: true,
                    onEnd: function (evt) {
                        let total_object = canvas.getObjects();
                        let newIndex = total_object.length - evt.newIndex - 2;
                        let oldIndex = total_object.length - evt.oldIndex - 2;
                        let index = newIndex + 1;
                        let obj = total_object[oldIndex + 1];
                        canvas.moveTo(obj, index);
                        canvas.requestRenderAll();
                    },
                });
                return () => sortable.destroy();
            }
        }
    }, [canvas]);

    const isActive = (id) => {
        if (selectedLayerIds.includes(id)) {
            return styles.active;
        } else {
            return '';
        }
    }

    const layerClick = (e, o) => {
        // console.log(o);
        if (o.lockElement) return;
        let newId = [];
        if (e.ctrlKey) {
            newId = [...selectedLayerIds, o.id];
        } else {
            newId = [o.id];
        }
        setSelectedLayerIds(newId);

        if (canvas._objects !== undefined) {
            let objs = [...canvas._objects];
            let selectedObjs = [];
            objs.map(obj => {
                if (newId.includes(obj.id) && !obj.isFrame) {
                    selectedObjs.push(obj);
                }
            });
            canvas.discardActiveObject();
            let sel;
            if (selectedObjs.length > 1) {
                sel = new fabric.ActiveSelection(selectedObjs, {
                    canvas: canvas,
                });
                canvas.setActiveObject(sel);
            } else {
                canvas.setActiveObject(selectedObjs[0]);
            }
            canvas.requestRenderAll();
        }
    }
    useEffect(() => {
        let ids = [];
        // console.log('Active in layers', activeObject);
        if (activeObject !== undefined && activeObject != '' && activeObject != null) {
            if (activeObject.type === 'activeSelection') {
                let objs = activeObject?._objects?.length ? [...activeObject._objects] : [];
                objs.map(obj => {
                    ids.push(obj.id);
                    setSelectedLayerIds(ids);
                    isActive(obj.id);
                });

            }
            if (activeObject.id) {
                ids.push(activeObject.id);
                setSelectedLayerIds(ids);
                isActive(activeObject.id);

            } else {
                setSelectedLayerIds(ids);
            }
        } else {
            setSelectedLayerIds(ids);
        }
    }, [activeObject]);

    return (
        <div>
            <div className={styles.layer_list} ref={layersRef}>
                {layers.map((item, index) => (!item.canvasFrame ?
                    <div className={`${styles.layer_item} ${isActive(item.id)}`} key={index}>
                        <div className={styles.layer_item_dragger}><GripVertical size={16} /></div>
                        <div className={styles.layer_item_inner}>
                            <div className={styles.layer_click} onClick={(e) => layerClick(e, item)}></div>
                            <div className={styles.layer_name}>
                                <div className={styles.layer_item_icon}>
                                    {item.type == 'textbox' && <Type size={16} />}
                                    {item.type == 'image' && <Image size={16} />}
                                    {(item.type == 'group' && !item.isPxSvg) && <Folder size={16} />}
                                    {item.isPxSvg && <Shapes size={16} />}
                                </div>
                                {item.name || "Layer " + (index + 1)}
                            </div>
                            <div className={styles.layer_controls}>
                                <Tooltip title={item?.visible ? "Hide" : "Show"} placement='top' arrow disableInteractive>
                                    <div className={`${styles.layer_control_btn} ${!item?.visible ? styles.active : ''}`} onClick={() => {
                                        let cLayers = [...layers];
                                        cLayers.map(obj => {
                                            if (obj.id === item.id) {
                                                obj.visible = item?.visible ? true : false;
                                            }
                                        });
                                        setLayers(cLayers);
                                        showHideObject(canvas, item);
                                    }}>
                                        {item?.visible ? <Eye size={16} /> : <EyeOff size={16} />}
                                    </div>
                                </Tooltip>
                                <Tooltip title={!item?.lockElement ? "Lock" : "Unlock"} placement='top' arrow disableInteractive>
                                    <div className={`${styles.layer_control_btn} ${item?.lockElement ? styles.active : ''}`} onClick={() => {
                                        let cLayers = [...layers];
                                        cLayers.map(obj => {
                                            if (obj.id === item.id) {
                                                obj.lockElement = item?.lockElement ? true : false;
                                            }
                                        });
                                        setLayers(cLayers);
                                        lockUnlockObject(canvas, item);
                                    }}>{!item?.lockElement ? <LockOpen size={16} /> : <Lock size={16} />}</div>
                                </Tooltip>
                            </div>
                        </div>
                    </div> : null
                ))}
                {layers.length === 0 && <div className="px_nodata"> <CircleOff size={16} /> No Layers</div>}
            </div>
        </div>
    );
}

export default Layers;