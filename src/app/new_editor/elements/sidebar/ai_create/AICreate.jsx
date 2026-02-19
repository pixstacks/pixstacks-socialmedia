import { callApi, toast } from "@/utils/commanService";
import { WandSparklesIcon, PlusIcon, ArrowLeft, Download, CircleOff, X } from "lucide-react";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { addImageToCanvas, downloadImageByUrl, showCanvasLoader } from "@/app/new_editor/helper";
import { useFabric } from "../../canvas/FabricContext";
import { Tooltip } from "@mui/material";

const AICreate = () => {
    const canvas = useFabric();
    const designId = useParams().id;

    const [loading, setLoading] = useState({ type: "", active: false });
    const [prompt, setPrompt] = useState("");
    const [generatedMedia, setGeneratedMedia] = useState(null);
    const [generatedMediaList, setGeneratedMediaList] = useState([]);
    const [totalPages, setTotalPages] = useState(1);
    const [currentPage, setCurrentPage] = useState(1);
    const [isBottom, setIsBottom] = useState(false);

    const showToast = (message, success = true) => toast(message, success);

    const handleGenerateImage = async () => {
        if (!prompt.trim()) {
            showToast("Please enter a prompt before generating an image.", false);
            return;
        }
        setLoading({ type: "generate", active: true });
        try {
            const response = await callApi({
                url: "users/generateImage",
                method: "POST",
                data: { prompt },
            });

            if (response.status && response.url) {
                setGeneratedMedia(response.url);
                showToast("✅ Image generated successfully!");
            } else {
                showToast(response.message || "Image generation failed.", false);
            }
        } catch (error) {
            console.error("❌ Error generating image:", error);
            showToast("Something went wrong while generating image.", false);
        } finally {
            setLoading({ type: "", active: false });
        }
    };
    const handleSaveToDesign = async () => {
        if (!generatedMedia) return;
        setLoading({ type: "save", active: true });
        showCanvasLoader(true, "Adding Image.")
        try {
            const saveResponse = await callApi({
                url: "users/saveImageToMedia",
                method: "POST",
                data: { mediaType: "image", url: generatedMedia, platformType: "aigenerated" },
            });
            if (saveResponse.status) {
                if (canvas && saveResponse?.data?.path) {
                    const imageUrl = `${process.env.NEXT_PUBLIC_S3_PATH}${saveResponse.data.path}`;
                    addImageToCanvas(canvas, imageUrl);
                }
                // Update media list
                setGeneratedMediaList(prev => [saveResponse.data, ...prev]);
                setGeneratedMedia(null)
                showToast("📌 Image added to design successfully!");
            } else {
                showToast(saveResponse.message || "Failed to save image.", false);
            }
        } catch (error) {
            console.error("❌ Error saving image:", error);
            showToast("Something went wrong while saving image.", false);
        } finally {
            showCanvasLoader(false, null)
            setLoading({ type: "", active: false });
        }
    };

    const addImage = (data) => {
        if (canvas) {
            const imageUrl = `${process.env.NEXT_PUBLIC_S3_PATH}${data.path}`;
            addImageToCanvas(canvas, imageUrl);
        }
    };

    const getMedia = async (page = 1) => {
        if (page > totalPages) return;
        const params = new URLSearchParams({
            limit: "30",
            page,
            keyword: "",
            mediaType: "image",
            platformType: "aigenerated",
        });

        try {
            const response = await callApi({
                method: "GET",
                url: `admin/media/getMedia?${params.toString()}`,
            });

            if (response.status) {
                setGeneratedMediaList(prev => page > 1 ? [...prev, ...response.data] : response.data);
                setTotalPages(response.pageCounts || 1);
                setCurrentPage(page);
            }
        } catch (error) {
            console.error("❌ Error fetching media:", error);
        }
    };

    const loadMore = () => {
        if (currentPage < totalPages) {
            getMedia(currentPage + 1);
        }
    };

    // Scroll detection
    useEffect(() => {
        const scrollContainer = document.getElementById('pxj_upload_tab');
        if (!scrollContainer) return;

        const handleScroll = () => {
            const { scrollTop, offsetHeight, scrollHeight } = scrollContainer;
            setIsBottom(scrollTop + offsetHeight >= scrollHeight - 10);
        };

        scrollContainer.addEventListener("scroll", handleScroll);
        return () => scrollContainer.removeEventListener("scroll", handleScroll);
    }, []);

    useEffect(() => {
        if (isBottom) {
            loadMore();
            setIsBottom(false);
        }
    }, [isBottom]);

    // Initial media fetch
    useEffect(() => {
        getMedia(1);
        return () => {
            setGeneratedMediaList([]);
            setTotalPages(1);
            setCurrentPage(1);
        };
    }, []);
    const deleteMedia = async (media) => {
        try {
            const response = await callApi({
                method: "get",
                url: `users/deleteMediaFromLibrary?target=${media._id}`,
                data: {},
            });
            if (response.status === 1) {
                toast(response.message || "Media deleted successfully!", true);
                setGeneratedMediaList(prev => prev.filter(item => item._id !== media._id));
            } else {
                toast(response.message || "Failed to delete media.", false);
            }
        } catch (err) {
            console.error("Delete Media Error:", err);
            toast("An error occurred while deleting media.", false);
        }
    };

    return (
        <>
            {!generatedMedia ? (
                <>
                    <div className="px_input_wrapper">
                        <label>Create image from text prompt</label>
                        <div className="px_input_inner">
                            <textarea
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                className="px_input"
                                placeholder="e.g. A fantasy landscape with castles and dragons"
                                rows={4}
                            />
                        </div>
                    </div>

                    <button
                        className="px_btn"
                        onClick={handleGenerateImage}
                        disabled={loading.active && loading.type === "generate"}
                    >
                        <WandSparklesIcon className="mr-2" />
                        {loading.active && loading.type === "generate"
                            ? "Generating... please wait"
                            : "Generate Image"}
                    </button>

                    {/* Generated Image List */}
                    <div className="px_ai_generated_image_list">
                        <div className="px_input_wrapper">
                            <label>Generated Image</label>
                            <div className="px_image_list col3">
                                <div className="px_image_list_inner">
                                    {generatedMediaList.map((mediaItem) => (
                                        <div key={mediaItem._id} className="px_image_item">
                                            <div className="px_image_item_inner">
                                                <Tooltip title="Remove" placement="top" arrow disableInteractive>
                                                    <div onClick={() => deleteMedia(mediaItem)} className="px_image_item_remove"><X strokeWidth={4} /></div>
                                                </Tooltip>
                                                <div className="px_image_item_img" onClick={() => addImage(mediaItem)}>
                                                    <img src={`${process.env.NEXT_PUBLIC_S3_PATH}${mediaItem.thumb || mediaItem.path}`} alt={mediaItem.title} />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            {generatedMediaList.length === 0 && (
                                <div className="px_nodata"><CircleOff size={16} /> No record found!</div>
                            )}
                        </div>
                    </div>
                </>
            ) : (
                <div className="px_ai_generated_preview">
                    <div className='px_back floating' onClick={() => setGeneratedMedia(null)}>
                        <ArrowLeft size={18} /> Generated Image Preview
                    </div>
                    <div className="mt-4">
                        <img src={generatedMedia} alt="Generated AI" className="max-w-xs border rounded" />
                        <div className="px_btn_list">
                            <button
                                className="px_btn"
                                onClick={handleSaveToDesign}
                                disabled={loading.active && loading.type === "save"}
                            >
                                <PlusIcon className="mr-2" />
                                {loading.active && loading.type === "save" ? "Adding..." : "Add to Design"}
                            </button>
                            <button className="px_btn px_btn_outline" onClick={() => downloadImageByUrl(generatedMedia)}>
                                <Download /> Download
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default AICreate;
