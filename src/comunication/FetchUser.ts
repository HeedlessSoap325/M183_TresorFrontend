/**
 * Fetch methodes for user api calls
 * @author Peter Rutschmann
 */

import { RegisterUserModel, AuthResponseModel, UserModel, LoginUserModel, EmailAddressModel, ResetPasswordModel, MessageResponseModel, TwoFactorAuthenticationEnableResponseModel, TwoFactorAuthenticationVerifyRequestModel, PasskeyCredentialResponseModel } from "../types/models";
import { api } from "./axios";
import { handleAxiosRequestErrors } from "../utils/errors";

export async function getUsers(): Promise<UserModel[]> {
    try {
        const { data } = await api.get<UserModel[]>('/users');
        return data;
    } catch (error) {
        handleAxiosRequestErrors(error);
    }
}

export async function postUser(registerUser: RegisterUserModel): Promise<AuthResponseModel> {
    try {
        const { data }= await api.post<AuthResponseModel>("/auth/register", registerUser);
        return data;
    } catch (error) {
        handleAxiosRequestErrors(error);
    }
};

export async function postUserLogin(loginUser: LoginUserModel): Promise<AuthResponseModel> {
    try {
        const { data } = await api.post<AuthResponseModel>("/auth/login", { otp: loginUser.otp, passkey: loginUser.passkey }, {
            headers: {
                Authorization: `Basic ${btoa(`${loginUser.email}:${loginUser.password}`)}`
            }
        });
        return data;
    } catch (error) {
        handleAxiosRequestErrors(error);
    }
};

export async function postForgottenPassword(emailAddress: EmailAddressModel): Promise<MessageResponseModel> {
    try {
        const { data } = await api.post<MessageResponseModel>("/auth/forgottenpassword", emailAddress);
        return data;
    } catch (error) {
        handleAxiosRequestErrors(error);
    }
}

export async function postResetPassword(resetPassword: ResetPasswordModel): Promise<MessageResponseModel> {
    try {
        const { data } = await api.post<MessageResponseModel>("/auth/resetpassword", resetPassword);
        return data;
    } catch (error) {
       handleAxiosRequestErrors(error);
    }
}

export async function logoutUser() {
    try {
        await api.post<any>("/auth/logout")
    } catch (error) {
        handleAxiosRequestErrors(error);
    }
}

export async function checkAccessToken(): Promise<boolean> {
    try {
        const response = await api.post<any>("/auth/check");
        return response.status === 200;
    } catch (error) { // error means response code wasn't ok
        return false;
    }
}

export async function postEnable2FA(): Promise<TwoFactorAuthenticationEnableResponseModel> {
    try {
        const { data } = await api.post<TwoFactorAuthenticationEnableResponseModel>("/auth/enable2fa");
        return data;
    } catch (error) {
       handleAxiosRequestErrors(error);
    }
}

export async function postVerify2FA(twoFactorAuthenticationVerifyRequest: TwoFactorAuthenticationVerifyRequestModel): Promise<boolean> {
    try {
        const { request } = await api.post<void>("/auth/verify2fa", twoFactorAuthenticationVerifyRequest);
        return request.ok;
    } catch (error) {
       handleAxiosRequestErrors(error);
    }
}

export async function postDisable2FA(): Promise<void> {
    try {
        const { data } = await api.post<void>("/auth/disable2fa");
        return data;
    } catch (error) {
       handleAxiosRequestErrors(error);
    }
}

export async function getUserPasskeys(): Promise<PasskeyCredentialResponseModel[]> {
    try {
        const { data } = await api.get<PasskeyCredentialResponseModel[]>("/passkey/");
        return data;
    } catch (error) {
       handleAxiosRequestErrors(error);
    }
}

export async function getPasskeyRegisterOptions(): Promise<string> {
    try {
        const { data } = await api.post<string>("/passkey/register/options");
        return data;
    } catch (error) {
       handleAxiosRequestErrors(error);
    }
}

export async function verifyAndSavePasskey(label: string, request: string): Promise<boolean> {
    try {
        const response = await api.post<void>("/passkey/register/verify", { label, request });
        return response.status === 200;
    } catch (error) {
       handleAxiosRequestErrors(error);
    }
}

export async function getPasskeyLoginOptions(): Promise<string> {
    try {
        const { data } = await api.post<string>("/passkey/login/options");
        return data;
    } catch (error) {
       handleAxiosRequestErrors(error);
    }
}

export async function deletePasskeyById(passkeyId: number): Promise<boolean> {
    try {
        const response = await api.delete<string>(`/passkey/${passkeyId}`);
        return response.status === 200;
    } catch (error) {
       handleAxiosRequestErrors(error);
    }
}
