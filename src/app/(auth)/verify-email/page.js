"use client";
import React, { useEffect } from "react";
import "@/app/assets/css/login.css";
import { callApi, toast } from "@/utils/commanService";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import Loader from "@/app/components/common/Loader";

const UpdatePassword = () => {
    const searchParams = useSearchParams();
    const router = useRouter()
    const verifyEmail = async () => {
        const token = searchParams.get("token");
        const email = searchParams.get("email");
        const resp = await callApi({
            url: "auth/verifyEmail",
            method: "post",
            data: { email, token },
        });
        toast(resp.message, resp.status ? true : false)
        setTimeout(() => {
            router.push("/")
        }, 2000);
    }
    useEffect(() => {
        verifyEmail()
    }, [])
    return (
        <Loader />
    );
};
export default UpdatePassword;