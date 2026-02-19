import { callApi, toast } from "@/utils/commanService";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import styles from "./Elements.module.css";
import { addImageToCanvas, skeletonLoader, uId } from "@/app/new_editor/helper";
import { useFabric } from "../../canvas/FabricContext";

const Elements = () => {
    const canvas = useFabric();
    const [elementData, setElementData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [activeCategory, setActiveCategory] = useState(null);
    const [activeCategoryData, setActiveCategoryData] = useState([]);

    useEffect(() => {
        getElementCategory(1, '');
    }, []);

    const getElementCategory = async (page = 1, keyword = '') => {
        setLoading(true);
        const response = await callApi({
            method: "GET",
            url: `editor/get-assets-by-category?keyword=${keyword}`,
        });
        if (response.status) {
            setElementData(response.data);
            setLoading(false);
        }
    };

    const getElementAssets = async (category) => {
        setActiveCategory(category);
        setLoading(true);
        const response = await callApi({
            method: "GET",
            url: `admin/media/getAssets?limit=-1&categoryId=${category._id}`,
        });
        if (response.status) {
            setActiveCategoryData(response.data);
            setLoading(false);
        } else {
            toast("Error In Getting Assets", false);
            setLoading(false);
        }
    }

    const addElementToCanvas = (item, categoryId) => {
        if (!canvas) return;
        let imagePath = `${process.env.NEXT_PUBLIC_S3_PATH}${item.path}`;
        // console.log("Adding element:", { imagePath, categoryId });
        const isFrame = categoryId === "686267d060b9f8e58136034d";
        addImageToCanvas(canvas, imagePath, isFrame);
    };

    return (
        <>
            {(activeCategory == null) ?
                <div className={styles.elements_wrapper} style={{ display: loading ? 'none' : 'block' }}>
                    {elementData.length > 0 && elementData.map((item) => (
                        <div className="px_image_grid_wrapper" key={item._id}>
                            <div className="px_image_grid_header">
                                <div className="px_image_grid_title">{item.title}</div>
                                <div className="px_image_grid_view_more" onClick={() => {
                                    getElementAssets(item);
                                }}>View All <ChevronRight /> </div>
                            </div>
                            <div className="px_image_list col3">
                                <div className="px_image_list_inner">
                                    {item.media.map((mediaItem) => (
                                        <div key={mediaItem._id} className="px_image_item" onClick={() => addElementToCanvas(mediaItem, item._id)}>
                                            <div className="px_image_item_inner">
                                                <div className="px_image_item_img">
                                                    <img src={`${process.env.NEXT_PUBLIC_S3_PATH}${mediaItem.thumb}`} alt={mediaItem.title} />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                :
                <div className={styles.elements_wrapper} style={{ display: loading ? 'none' : 'block' }}>
                    <div className='px_back' onClick={() => {
                        setActiveCategory(null);
                    }}><ArrowLeft size={18} /> {activeCategory.title}</div>
                    <div className="px_image_list col3">
                        <div className="px_image_list_inner">
                            {activeCategoryData.map((mediaItem) => (
                                <div key={mediaItem._id} className="px_image_item" onClick={() => addElementToCanvas(mediaItem, activeCategory._id)}>
                                    <div className="px_image_item_inner">
                                        <div className="px_image_item_img">
                                            <img src={`${process.env.NEXT_PUBLIC_S3_PATH}${mediaItem.thumb}`} alt={mediaItem.title} />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            }

            {loading && [...Array(4)].map(index =>
                <div key={Math.random()}>
                    <div className="px_skeleton_grid">
                        {skeletonLoader({ type: 'list', count: 1, width: '100%', height: 18, style: { opacity: 0.5, marginBottom: '12px' } })}
                    </div>
                    <div className="px_skeleton_grid col3">
                        {skeletonLoader({ type: 'grid', count: 6, width: '100%', height: 74, style: { opacity: 0.5 } })}
                    </div>
                    <div style={{ height: 20 }}></div>
                </div>
            )}
        </>
    );
}

export default Elements;