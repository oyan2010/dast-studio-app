export interface GeneratedDesign {
    imageUrl: string;
    prompt: string;
}

/**
 * Whisk generation must run server-side.
 *
 * Never fetch session cookies or other credentials into browser code.
 * Configure VITE_WHISK_PROXY_URL to an authenticated backend endpoint
 * (for example a Cloud Function) that holds the Whisk session server-side,
 * verifies the caller, rate-limits requests, and returns only the result.
 */
export const generateDesign = async (prompt: string): Promise<GeneratedDesign> => {
    const proxyUrl = import.meta.env.VITE_WHISK_PROXY_URL as string | undefined;

    if (!proxyUrl) {
        throw new Error(
            "Whisk proxy is not configured. Set VITE_WHISK_PROXY_URL to an authenticated server endpoint."
        );
    }

    const response = await fetch(proxyUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ prompt }),
    });

    if (!response.ok) {
        throw new Error(`Design generation failed (${response.status}).`);
    }

    const data = (await response.json()) as Partial<GeneratedDesign>;
    if (!data.imageUrl) {
        throw new Error("Design generation returned no image.");
    }

    return { imageUrl: data.imageUrl, prompt };
};
