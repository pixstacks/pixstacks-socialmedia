import React, { useState, useEffect, useRef } from "react";
import svg from "../../assets/icons/svg";
import { callApi } from "@/utils/commanService";
import Loader from "./Loader";
import useStore from "@/store/useStore";

const LanguageSelect = () => {
  const dropdownRef = useRef(null);
  const { selectedLang, setSelectedLang } = useStore();

  const [languages, setLanguages] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    getLanguages();
  }, []);

  const getLanguages = async () => {
    try {
      setIsLoading(true);
      const response = await callApi({
        url: "admin/getLanguage",
        method: "GET",
      });

      if (response.status === 1) {
        const activeLanguages = response.data.filter(
          (lang) => lang.status === true
        );
        setLanguages(activeLanguages);

        const defaultLang =
          activeLanguages.find((lang) => lang.isDefault) || activeLanguages[0];

        if (
          !selectedLang?.code ||
          !selectedLang?.words ||
          selectedLang._id !== defaultLang._id
        ) {
          const langDetailsResponse = await callApi({
            url: `admin/getLanguageById?languageId=${defaultLang._id}`,
            method: "GET",
          });

          if (langDetailsResponse.status === 1) {
            setSelectedLang({
              ...defaultLang,
              words: langDetailsResponse.data.words,
            });
          }
        }
      }
    } catch (err) {
      console.error("API Error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClickOutside = (event) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);



  return (
    <div className="pxs_header_language" ref={dropdownRef}>
      <button
        className="pxs_language_select"
        onClick={() => setIsOpen(!isOpen)}
      >
        <img
          className="pxs_language_flag"
          src={selectedLang?.flag}
          alt={selectedLang?.code}
        />
        <span className="fs_14 fw_500">{selectedLang?.code}</span>
        <span>{svg.app.ddArrow}</span>
      </button>
      {isOpen && (
        <div className="pxs_language_list">
          {languages.map((lang) => (
            <button
              key={lang._id}
              onClick={async () => {
                const langDetailsResponse = await callApi({
                  url: `admin/getLanguageById?languageId=${lang._id}`,
                  method: "GET",
                });
                if (langDetailsResponse.status === 1) {
                  const langWithWords = langDetailsResponse.data;
                  setSelectedLang({
                    ...lang, words: langWithWords.words,
                  });
                  setIsOpen(false);
                }
              }}
            >
              <img src={lang.flag} alt={lang.code} />
              <span className="fs_14 fw_500">{lang.language}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LanguageSelect;
