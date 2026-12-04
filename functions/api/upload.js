
export async function onRequestPost({ request, env }) {
    try {
        const cloudName = env.CLOUDINARY_CLOUD_NAME;
        const uploadPreset = env.CLOUDINARY_UPLOAD_PRESET;

        if (!cloudName || !uploadPreset) {
            return Response.json(
                { error: "Cloudinary configuration missing." },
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

        const uploadData = new FormData();

        uploadData.append("file", file);
        uploadData.append("upload_preset", uploadPreset);

        const response = await fetch(
            `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
            {
                method: "POST",
                body: uploadData
            }
        );

        const result = await response.json();

        if (!response.ok || !result.secure_url) {
            return Response.json(
                {
                    error: result.error?.message || "Cloudinary upload failed."
                },
                { status: 502 }
            );
        }

        return Response.json({
            success: true,
            url: result.secure_url
        });

    } catch (error) {
        return Response.json(
            { error: "Server error. Please try again." },
            { status: 500 }
        );
    }
}
