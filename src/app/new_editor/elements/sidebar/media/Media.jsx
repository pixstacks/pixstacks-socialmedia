import { useCallback, useEffect, useRef, useState, useMemo } from "react";
import Masonry from 'react-masonry-css';
import { useFabric } from "../../canvas/FabricContext";
import { ArrowLeft, ChevronRight, SearchIcon, X } from "lucide-react";
import { addBackgroundToFrame, addImageToCanvas, showCanvasLoader } from "@/app/new_editor/helper";
import { useParams } from "next/navigation";
import { callApi, toast } from "@/utils/commanService";

const Media = ({ callFor = "image" }) => {
    const designId = useParams().id;
    const canvas = useFabric();

    const [allImages, setAllImages] = useState([]);
    const [categoryData, setCategoryData] = useState({});
    const [activeCategory, setActiveCategory] = useState(null);
    const [searchKeyword, setSearchKeyword] = useState("");
    const [selPlatform, setSelPlatform] = useState('unsplash');

    const [pagination, setPagination] = useState({
        page: 1,
        total: 0,
        loading: false,
        hasMore: true
    });

    const divRef = useRef(null);
    const abortControllerRef = useRef(null);
    const isMountedRef = useRef(true);

    useEffect(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };
    }, []);

    const searchImages = useCallback(async (page = 1, keyword = "", isNewSearch = false) => {
        if (!isMountedRef.current || pagination.loading) return;

        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }

        abortControllerRef.current = new AbortController();

        setPagination(prev => ({ ...prev, loading: true }));

        try {
            const url = `users/searchImages?limit=30&page=${page}&platform=${selPlatform}&keyword=${keyword || searchKeyword}`;
            const response = await callApi({
                method: "GET",
                url: url,
                signal: abortControllerRef.current.signal
            });

            if (!isMountedRef.current) return;

            const images = response.data || [];
            const total = parseInt(response?.total || 0);

            setPagination(prev => ({
                ...prev,
                page,
                total,
                hasMore: images.length === 30 && (page * 30) < total,
                loading: false
            }));

            if (isNewSearch || page === 1) {
                setAllImages(images);
            } else {
                setAllImages(prev => {
                    const existingUrls = new Set(prev.map(img => img.url));
                    const newImages = images.filter(img => !existingUrls.has(img.url));
                    return [...prev, ...newImages];
                });
            }
        } catch (error) {
            if (error.name === 'AbortError') return;

            if (isMountedRef.current) {
                setPagination(prev => ({ ...prev, loading: false }));
                console.error("❌ Error searching images:", error);
            }
        }
    }, [selPlatform, searchKeyword]);

    const getCategoryData = useCallback(async () => {
        if (!isMountedRef.current) return;

        try {
            const url = `users/searchImages?limit=8&page=1&platform=${selPlatform}&category=true`;
            const response = await callApi({
                method: "GET",
                url: url,
            });

            if (isMountedRef.current) {
                setCategoryData(response.categories || {});
            }
        } catch (error) {
            console.error("❌ Error fetching category data:", error);
        }
    }, [selPlatform]);

    const handleCategoryClick = useCallback((categoryName, images) => {
        setActiveCategory({
            title: categoryName,
            images: images
        });
        setSearchKeyword("");
        setAllImages([]);
        setPagination({
            page: 1,
            total: 0,
            loading: false,
            hasMore: true
        });
        searchImages(1, categoryName, true);
    }, [searchImages]);

    const handleSearch = useCallback(() => {
        if (!searchKeyword.trim()) return;

        setActiveCategory({
            title: searchKeyword,
            images: []
        });
        setAllImages([]);
        setPagination({
            page: 1,
            total: 0,
            loading: false,
            hasMore: true
        });
        searchImages(1, searchKeyword, true);
    }, [searchKeyword, searchImages]);

    const loadMore = useCallback(() => {
        if (pagination.loading || !pagination.hasMore || !activeCategory) return;

        const nextPage = pagination.page + 1;
        searchImages(nextPage);
    }, [pagination, activeCategory, searchImages]);

    useEffect(() => {
        if (!divRef.current || !activeCategory) return;

        const div = divRef.current;
        const scrollTimeoutRef = { current: null };

        const handleScroll = () => {
            if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);

            scrollTimeoutRef.current = setTimeout(() => {
                if (!div || pagination.loading || !pagination.hasMore) return;

                const { scrollTop, scrollHeight, clientHeight } = div;
                const isBottom = scrollTop + clientHeight >= scrollHeight - 100;

                if (isBottom) {
                    loadMore();
                }
            }, 150);
        };

        div.addEventListener('scroll', handleScroll);

        return () => {
            div.removeEventListener('scroll', handleScroll);
            if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
        };
    }, [activeCategory, pagination.loading, pagination.hasMore, loadMore]);

    useEffect(() => {
        if (!activeCategory) {
            getCategoryData();
        } else {
            setPagination(prev => ({ ...prev, page: 1 }));
            searchImages(1, activeCategory.title, true);
        }
    }, [selPlatform]);

    const addImage = useCallback(async (imageUrl) => {
        try {
            toast("⏳ Please wait while we are adding image.", true);
            showCanvasLoader(true, 'Adding image.');

            const saveResponse = await callApi({
                url: "editor/addmedia-to-design",
                method: "POST",
                data: {
                    id: designId,
                    imageUrl: imageUrl,
                },
            });

            if (saveResponse.status && saveResponse.data && canvas) {
                let imageUrl = `${process.env.NEXT_PUBLIC_S3_PATH}${saveResponse.data.filePath}`;

                if (callFor === "background") {
                    addBackgroundToFrame(canvas, imageUrl);
                } else {
                    addImageToCanvas(canvas, imageUrl);
                }

                setTimeout(() => {
                    toast("✅ Image added successfully!", true);
                }, 1500);
            } else {
                toast(saveResponse.message || "Failed to save image.", false);
            }
        } catch (err) {
            console.error("❌ Error in addImage:", err);
            toast("Something went wrong while adding image.", false);
        } finally {
            showCanvasLoader(false, '');
        }
    }, [designId, canvas, callFor]);

    const platformTabs = useMemo(() => (
        <div className="px_platform_tabs">
            {["unsplash", "pixabay", "pexels"].map((platform) => (
                <div
                    key={platform}
                    className={`px_platform_tab ${platform === selPlatform ? "active" : ""}`}
                    onClick={() => setSelPlatform(platform)}
                >
                    {platform.toUpperCase()}
                </div>
            ))}
        </div>
    ), [selPlatform]);

    const searchBox = useMemo(() => (
        <div className="px_search_box" style={{ marginBottom: 14 }}>
            <div className="px_search_icon">
                <SearchIcon />
            </div>
            <input
                type="text"
                name="search"
                placeholder="Search..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        handleSearch();
                    }
                }}
            />
        </div>
    ), [searchKeyword, handleSearch]);

    const categoryView = useMemo(() => {
        if (Object.keys(categoryData).length === 0) return null;

        return Object.entries(categoryData).map(([categoryName, images]) => (
            <div className="px_image_grid_wrapper" key={categoryName}>
                <div className="px_image_grid_header">
                    <div className="px_image_grid_title">{categoryName}</div>
                    <div
                        className="px_image_grid_view_more"
                        onClick={() => handleCategoryClick(categoryName, images)}
                    >
                        View All <ChevronRight />
                    </div>
                </div>
                <div className="px_image_list col4 fit_box">
                    <div className="px_image_list_inner">
                        {images.slice(0, 8).map((mediaItem, mediaIndex) => (
                            <div
                                key={mediaIndex}
                                className="px_image_item"
                                onClick={() => addImage(mediaItem.url)}
                            >
                                <div className="px_image_item_inner">
                                    <div className="px_image_item_img">
                                        <img
                                            src={mediaItem.thumb}
                                            alt={mediaItem.alt || categoryName}
                                            loading="lazy"
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        ));
    }, [categoryData, handleCategoryClick, addImage]);

    const masonryView = useMemo(() => (
        <>
            <div className='px_back floating' onClick={() => {
                setActiveCategory(null);
                setAllImages([]);
                setSearchKeyword("");
                setPagination({
                    page: 1,
                    total: 0,
                    loading: false,
                    hasMore: true
                });
            }}>
                <ArrowLeft size={18} /> {searchKeyword || activeCategory?.title}
            </div>

            <div className="px_media_wrapper" ref={divRef}>
                <Masonry
                    breakpointCols={3}
                    className="px_grid"
                    columnClassName="px_grid_column"
                >
                    {allImages.map((image, index) => (
                        <div
                            key={`${image.url}-${index}`}
                            className="px_grid_item"
                            onClick={() => addImage(image.url)}
                            draggable="true"
                            onDragStart={(e) => e.dataTransfer.setData("image-url", image.image)}
                        >
                            <img
                                src={image.thumb}
                                alt={image.alt || activeCategory?.title}
                                loading="lazy"
                            />
                        </div>
                    ))}
                </Masonry>
                {pagination.loading && (
                    <div className="px_loading_indicator">
                        Loading images...
                    </div>
                )}
                {!pagination.hasMore && allImages.length > 0 && (
                    <div className="px_no_more_results">
                        No more images to load
                    </div>
                )}
            </div>
        </>
    ), [allImages, activeCategory, searchKeyword, pagination.loading, pagination.hasMore, addImage]);

    return (
        <>
            {!activeCategory ? (
                <>
                    {platformTabs}
                    {searchBox}
                    {categoryView}
                </>
            ) : (
                masonryView
            )}
        </>
    );
};

export default Media;