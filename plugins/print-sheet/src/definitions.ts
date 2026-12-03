export interface PrintSheetPlugin {
    print(options?: { jobName?: string }): Promise<{ ok: boolean }>;
}
