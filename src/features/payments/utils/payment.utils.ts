export function amountOrZero(amount: number): number {
    return Number.isFinite(amount) ? amount : 0;
}
