export interface IPendingCallback {
    state: string;
    resolve: (params: URLSearchParams) => void;
    reject: (error: Error) => void;
    timer: NodeJS.Timeout;
}
