"use client";
import { useEffect, useState, useRef, useMemo } from "react";
import WebFont from "webfontloader";
import { useFabric } from "../../canvas/FabricContext";
import { dropdownToggle } from "@/app/new_editor/helper";
import { ChevronDown, SearchIcon, X } from "lucide-react";
import { useEditorStore } from "@/store/editorStore";

const Fonts = (props) => {
    const canvas = useFabric();
    const [selectedFont, setSelectedFont] = useState("Roboto");
    const editorFonts = useEditorStore((state) => state.editorFonts);
    const S3_PATH = process.env.NEXT_PUBLIC_S3_PATH;
    const { activeObject, saveCanvasNewHistory, saveCanvasOldHistory } = window?.ImageEditor || {};
    const [loadedFonts, setLoadedFonts] = useState(editorFonts.slice(0, 20));
    const [hasMore, setHasMore] = useState(true);
    const [searchKeyword, setSearchKeyword] = useState("");
    const dropdownRef = useRef(null);
    const fontSelectRef = useRef(null);
    const loadGoogleFonts = (fonts = []) => {
        return new Promise((resolve) => {
            WebFont.load({
                google: {
                    families: fonts.map((f) => `${f.name}:${f.weights}`),
                },
                active: resolve,
            });
        });
    };
    useEffect(() => {
        const updateSelectedFont = (obj) => {
            if (!obj) return;
            setSelectedFont(obj.fontFamily || "Roboto");
            if (obj.fontWeight) props.changeFontWeight(parseInt(obj.fontWeight) || 400);
        };
        updateSelectedFont(activeObject);
    }, [activeObject?.fontFamily]);

    const handleFontChange = async (font) => {
        saveCanvasOldHistory()
        setSelectedFont(font.family);
        fontSelectRef?.current.removeAttribute("dd-status");
        props.setFontWeightList(font.variants || []);
        props.changeFontWeight(400);
        const variantsString = (font.variants || []).join(",");
        const fontForLoad = [
            { name: font.family, weights: variantsString, },
        ];
        await loadGoogleFonts(fontForLoad);
        if (canvas) {
            const activeObj = canvas.getActiveObject();
            if (activeObj && activeObj.type === "textbox") {
                activeObj.set("fontFamily", font.family);
                activeObj.set("props", { ...activeObj?.props, fontFamily: font });
                canvas.requestRenderAll();
                saveCanvasNewHistory();
            }
        }
    };
    const handleScroll = (e) => {
        const bottom = e.target.scrollTop + e.target.clientHeight >= e.target.scrollHeight - 10;
        if (bottom && hasMore) {
            const filteredFonts = filteredEditorFonts.slice(loadedFonts.length);
            const nextBatch = filteredFonts.slice(0, 20);
            if (nextBatch.length > 0) {
                setLoadedFonts((prev) => [...prev, ...nextBatch]);
            } else {
                setHasMore(false);
            }
        }
    };
    const filteredEditorFonts = useMemo(() => {
        const keyword = searchKeyword.trim().toLowerCase();
        if (!keyword) return editorFonts;
        return editorFonts.filter((font) =>
            font.family.toLowerCase().includes(keyword)
        );
    }, [editorFonts, searchKeyword]);
    useEffect(() => {
        setLoadedFonts(filteredEditorFonts.slice(0, 20));
        setHasMore(filteredEditorFonts.length > 20);
    }, [filteredEditorFonts]);
    const clearSearch = () => setSearchKeyword("");

    return (
        <div className="px_input_wrapper">
            <label>Font Family</label>
            <div className={`px_select`} ref={fontSelectRef}>
                <div className={`px_select_toggle`} onClick={(e) => dropdownToggle(e)}>
                    {selectedFont}
                    <span>
                        <ChevronDown />
                    </span>
                </div>
                <div
                    className={`px_select_dropdown`}
                    style={{ maxHeight: "400px", overflowY: "auto" }}
                    ref={dropdownRef}
                    onScroll={handleScroll}
                >
                    <div className="px_search_box">
                        <div className="px_search_icon">
                            <SearchIcon />
                        </div>
                        <input
                            type="text"
                            placeholder="Search fonts..."
                            value={searchKeyword}
                            onChange={(e) => setSearchKeyword(e.target.value)}
                        />
                        {searchKeyword.length > 0 && (
                            <span className="px_search_clear" onClick={clearSearch}>
                                <X />
                            </span>
                        )}
                    </div>
                    {loadedFonts.map((font) => {
                        const previewKey =
                            font.image_files?.["400"] ||
                            font.image_files?.["regular"] ||
                            Object.values(font.image_files || {})[0];

                        return (
                            <div
                                key={font._id}
                                className={`px_select_item ${selectedFont === font.family ? "active" : ""
                                    }`}
                                onClick={() => handleFontChange(font)}
                            >
                                {previewKey ? (
                                    <img
                                        width={"80%"}
                                        src={S3_PATH + previewKey}
                                        alt={font.family}
                                    />
                                ) : (
                                    <span>{font.family}</span>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default Fonts;
