"use client";
import { Film } from "lucide-react";
import Image, { type ImageProps } from "next/image";
import { type ReactNode, useState } from "react";
import { cn } from "@/lib/utils";
import { getTmdbImageUrl } from "@/lib/utils/tmdbUtils";

type TmdbImageProps = Omit<ImageProps, "src"> & {
	path: string | null | undefined;
	tmdbSize?: "w500" | "w1280" | "original";
	fallback?: ReactNode;
};

const TmdbImage = ({
	path,
	tmdbSize,
	fallback,
	className,
	alt,
	...props
}: TmdbImageProps) => {
	const [failedPath, setFailedPath] = useState<string | null>(null);

	if (!path || failedPath === path) {
		if (fallback !== undefined) return fallback;
		return (
			<div
				role="img"
				aria-label={alt}
				className={cn(
					"flex items-center justify-center bg-surface-container-high text-outline",
					className,
				)}
			>
				<Film className="size-1/4" aria-hidden="true" />
			</div>
		);
	}

	return (
		<Image
			{...props}
			alt={alt}
			className={className}
			src={getTmdbImageUrl(path, tmdbSize)}
			onError={() => setFailedPath(path)}
		/>
	);
};

export default TmdbImage;
