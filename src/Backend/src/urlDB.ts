const urlDb = new Map<string, {
    url: string,
    expiry: Date,
    createdAt: Date,
    clicks: { timestamp: Date, referrer: string, geo: string | undefined}[];
}>();

export default urlDb