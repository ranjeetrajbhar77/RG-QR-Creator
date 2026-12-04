
export async function onRequestPost({ request, env }) {
    try {
        const apiKey = env.IMGBB_API_KEY;

        if (!apiKey) {
            return Response.json(
                { error: "ImgBB API key is missing." },
                { status: 500 }
            );
        }

        const formData = await request.formData();
        const file = formData.get("image");

        if (!file || typeof file.arrayBuffer !== "function") {
            return Response.json(
                { error: "Please select an image." },
                { status: 400 }
            );
        }

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            return Response.json(
                { error: "Only JPG, PNG and WEBP are allowed." },
                { status: 400 }
            );
        }

        if (file.size === 0 || file.size > 10 * 1024 * 1024) {
            return Response.json(
                { error: "Image must be under 10 MB." },
                { status: 400 }
            );
        }

        const bytes = new Uint8Array(await file.arrayBuffer());
        let binary = "";

        for (const byte of bytes) {
            binary += String.fromCharCode(byte);
        }

        const base64Image = btoa(binary);

        const uploadData = new FormData();
        uploadData.append("image", base64Image);

        const response = await fetch(
            `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
            {
                method: "POST",
                body: uploadData
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success || !result.data?.url) {
            return Response.json(
                { error: "ImgBB upload failed." },
                { status: 502 }
            );
        }

        return Response.json({
            success: true,
            url: result.data.url
        });

    } catch (error) {
        return Response.json(
            { error: "Server error. Please try again." },
            { status: 500 }
        );
    }
}
