import { callApi, toast } from "@/utils/commanService";
import { Tooltip } from "@mui/material";
import { CloudUpload, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useFabric } from "../../canvas/FabricContext";
import { addImageToCanvas, addBackgroundToFrame } from "@/app/new_editor/helper";

const Uploads = ({ callFor = "image" }) => {
    const canvas = useFabric();
    const [uploadingStatus, setUploadingStatus] = useState(false);
    const [progress, setProgress] = useState(40);
    const [keyword, setKeyword] = useState("");
    const [mediaList, setMediaList] = useState([]);
    const [totalPages, setTotalPages] = useState(1);
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [isBottom, setIsBottom] = useState(false);
    useEffect(() => {
        const scrollContainer = document.getElementById('pxj_upload_tab');
        if (!scrollContainer) return;
        const handleScroll = () => {
            if (!scrollContainer) return;
            const scrollPosition = scrollContainer.scrollTop + scrollContainer.offsetHeight;
            if (scrollPosition >= scrollContainer.scrollHeight - 10) {
                setIsBottom(true);
            } else {
                setIsBottom(false);
            }
        };
        scrollContainer.addEventListener("scroll", handleScroll);
        return () => {
            scrollContainer && scrollContainer.removeEventListener("scroll", handleScroll);
        };
    }, []);

    useEffect(() => {
        if (!isBottom) return;
        loadMore();
        setIsBottom(false);
    }, [isBottom]);
    /* Loadmore on scroll to bottom end */

    const loadMore = () => {
        if (currentPage < totalPages) {
            const nextPage = currentPage + 1;
            getMedia(nextPage);
            setCurrentPage(nextPage);
        }
    };


    const uploadFiles = async (e) => {
        e.preventDefault();
        const files = e.target.files || e.dataTransfer.files;
        if (!files || files.length === 0) return;

        const acceptedTypes = ["image/jpeg", "image/png", "image/webp"];
        const acceptedFiles = Array.from(files).filter((file) => {
            if (acceptedTypes.includes(file.type)) return true;
            toast(`File type not allowed: ${file.name}`, false);
            return false;
        });
        if (acceptedFiles.length === 0) return;

        setSelectedFiles(acceptedFiles);
        setUploadingStatus(true);
        setProgress(0);

        const totalFiles = acceptedFiles.length;
        let completedFiles = 0;

        const uploadPromises = acceptedFiles.map(async (file) => {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("mediaType", "image");

            if (file.type.startsWith("image") && typeof processImage === "function") {
                try {
                    const d = await processImage(file);
                    formData.append("height", d.height);
                    formData.append("width", d.width);
                } catch (err) {
                    console.warn("Failed to process image:", file.name, err);
                }
            }

            try {
                const response = await callApi({
                    method: "post",
                    url: "users/addMediaToLibrary",
                    data: formData,
                    isFormdata: true,
                });

                if (response?.status === 1 && response?.data) {
                    toast(`Uploaded: ${file.name}`, true);
                } else {
                    toast(`Failed to upload: ${file.name}`, false);
                }
            } catch (err) {
                console.error("Upload Error:", file.name, err);
                toast(`Error uploading file: ${file.name}`, false);
            } finally {
                completedFiles += 1;
                setProgress(Math.round((completedFiles / totalFiles) * 100));
            }
        });

        await Promise.all(uploadPromises);
        clearSelectedFiles()
        setUploadingStatus(false);
        setSelectedFiles([]);
        setProgress(0);
        getMedia(1);

    };
    const deleteMedia = async (media) => {
        try {
            const response = await callApi({
                method: "get",
                url: `users/deleteMediaFromLibrary?target=${media._id}`,
                data: {},
            });
            if (response.status === 1) {
                toast(response.message || "Media deleted successfully!", true);
                setMediaList(prev => prev.filter(item => item._id !== media._id));
            } else {
                toast(response.message || "Failed to delete media.", false);
            }
        } catch (err) {
            console.error("Delete Media Error:", err);
            toast("An error occurred while deleting media.", false);
        }
    };


    const clearSelectedFiles = () => {
        const fileInput = document.getElementById('fileInput');
        if (fileInput) {
            fileInput.value = '';
        }
    }

    useEffect(() => {
        getMedia(currentPage);
        return () => {
            setMediaList([]);
            setTotalPages(1);
            setCurrentPage(1);
        };
    }, []);

    const getMedia = async (page = 1) => {
        let url = `admin/media/getMedia?limit=30&page=${page}&keyword=${keyword}&mediaType=image&platformType=local`
        const response = await callApi({
            method: "GET",
            url: url,
        });
        if (response.status) {
            if (page > 1) {
                setMediaList(prev => [...prev, ...response.data]);
            } else {
                setMediaList(response.data);
            }
            setTotalPages(response.pageCounts);
            setCurrentPage(page);
        }
    };

    const addImage = (data) => {
        if (canvas) {
            let imageUrl = `${process.env.NEXT_PUBLIC_S3_PATH}${data.path}`;
            if (callFor === "background") {
                addBackgroundToFrame(canvas, imageUrl)
            } else {
                addImageToCanvas(canvas, imageUrl);
            }
        }

    };




    return (
        <>
            <div className={`px_upload_box ${uploadingStatus ? 'uploading' : ''}`}>
                <div
                    className="px_upload_inner"
                    onDrop={(e) => uploadFiles(e)}
                    onDragOver={(e) => {
                        e.preventDefault(); e.target.style.borderColor = 'var(--primary-color)';
                    }}
                    onDragLeave={(e) => {
                        e.preventDefault(); e.target.style.borderColor = 'var(--line-color)';
                    }}
                    onMouseLeave={(e) => {
                        e.preventDefault(); e.target.style.borderColor = 'var(--line-color)';
                    }}
                    onClick={() => document.getElementById(`fileInput${callFor}`).click()}
                >
                    <div className="px_upload_icon"><CloudUpload strokeWidth={1.2} /> </div>
                    <p>Drag and drop your image here</p>
                    <h3>OR</h3>
                    <button className="px_btn">Browse Files</button>
                    <input type="file" id={`fileInput${callFor}`} style={{ display: 'none' }} onChange={(e) => uploadFiles(e)} multiple />
                </div>
                <div className="px_upload_progress">
                    <div className="px_progress_bar">
                        <div className="px_progress_fill" style={{ width: `${progress}%` }}></div>
                    </div>
                    <div className="px_progress_text">{`Uploading ${selectedFiles.length} file${selectedFiles.length > 1 ? 's' : ''}`} <span>{progress}%</span></div>
                </div>
            </div>
            <div className="px_image_list col3">
                <div className="px_image_list_inner">
                    {mediaList.map((mediaItem) => (
                        <div key={mediaItem._id} className="px_image_item">
                            <div className="px_image_item_inner">
                                <Tooltip title="Remove" placement="top" arrow disableInteractive>
                                    <div onClick={() => deleteMedia(mediaItem)} className="px_image_item_remove"><X strokeWidth={4} /></div>
                                </Tooltip>
                                <div className="px_image_item_img" onClick={() => addImage(mediaItem)}>
                                    <img src={`${process.env.NEXT_PUBLIC_S3_PATH}${mediaItem.thumb}`} alt={mediaItem.title} />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}

export default Uploads;