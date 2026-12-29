
/**
 * Generates Gaussian-distributed random noise
 * using the Box-Muller transform.
 *
 * mean = 0
 * standard deviation = stdDev
 */
export function gaussianNoise(
    stdDev: number,
    random: () => number = Math.random
): number {
    if (stdDev === 0) {
        return 0;
    }

    // Avoid log(0).
    const u1 = Math.max(random(), Number.EPSILON);
    const u2 = random();

    const standardNormal =
        Math.sqrt(-2 * Math.log(u1)) *
        Math.cos(2 * Math.PI * u2);

    return standardNormal * stdDev;
}
