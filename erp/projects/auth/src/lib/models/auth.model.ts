
export interface ILoginRequestModel {
    username: string;
    password: string;
    clientId: string;
    DNTCaptchaInputText: string;
    clientSecret: string;
}

export interface ILoginResponseModel {
    accessToken: string;
    expireDate: string;
    message: string;
    refreshToken: string;
    succeed: boolean;
}

export interface ICaptchaModel {
    dntCaptchaImgUrl: string;
    dntCaptchaId: string;
    dntCaptchaTextValue: string;
    dntCaptchaTokenValue: string;
}

