import { useEffect, useRef } from "react";
import type { MouseEvent } from "react";
import { useSearchParams } from "react-router";

const photos = [
  {
    id: "1",
    src: "/photos/photo-1.jpg",
    title: "Khoảnh khắc 01",
    description: "Ảnh đầu tiên trong bộ sưu tập.",
  },
  {
    id: "2",
    src: "/photos/photo-2.jpg",
    title: "Khoảnh khắc 02",
    description: "Ảnh thứ hai trong bộ sưu tập.",
  },
  {
    id: "3",
    src: "/photos/photo-3.jpg",
    title: "Khoảnh khắc 03",
    description: "Ảnh thứ ba trong bộ sưu tập.",
  },
];

export function PhotoGalleryPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  // URL là nguồn dữ liệu duy nhất cho ảnh đang chọn.
  const selectedPhotoId = searchParams.get("photoId");
  const selectedPhoto = photos.find(
    (photo) => photo.id === selectedPhotoId,
  );

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (selectedPhoto) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();

      const trigger = triggerRef.current;

      if (trigger?.isConnected) {
        trigger.focus({ preventScroll: true });
      }

      triggerRef.current = null;
    }
  }, [selectedPhoto]);

  function openPhoto(
    photoId: string,
    event: MouseEvent<HTMLButtonElement>,
  ): void {
    triggerRef.current = event.currentTarget;

    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      next.set("photoId", photoId);
      return next;
    });
  }

  function closePhoto(): void {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        next.delete("photoId");
        return next;
      },
      { replace: true },
    );
  }

  return (
    <main className="app">
      <header className="page-header">
        <p className="eyebrow">LAB 04 · HOMEWORK 03</p>
        <h1>Photo Gallery</h1>
        <p className="subtitle">
          Chọn một ảnh để xem chi tiết. Có thể chia sẻ đường dẫn ảnh.
        </p>
      </header>

      {selectedPhotoId !== null && !selectedPhoto && (
        <div className="gallery-warning" role="status">
          <p>Không tìm thấy ảnh theo mã trong URL.</p>

          <button
            className="undo-button"
            type="button"
            onClick={closePhoto}
          >
            Xóa lựa chọn không hợp lệ
          </button>
        </div>
      )}

      <section aria-label="Bộ sưu tập ảnh">
        <ul className="photo-grid">
          {photos.map((photo) => (
            <li key={photo.id}>
              <button
                className="photo-thumbnail"
                type="button"
                aria-label={`Mở ảnh ${photo.title}`}
                aria-haspopup="dialog"
                onClick={(event) => openPhoto(photo.id, event)}
              >
                <img
                  src={photo.src}
                  alt=""
                  loading="lazy"
                  width={600}
                  height={400}
                />

                <span>{photo.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <dialog
        ref={dialogRef}
        className="photo-dialog"
        aria-labelledby="photo-dialog-title"
        aria-describedby="photo-dialog-description"
        onCancel={(event) => {
          // Escape cập nhật URL; effect sẽ đóng dialog.
          event.preventDefault();
          closePhoto();
        }}
        onClose={() => {
          // Đồng bộ URL nếu dialog được đóng trực tiếp.
          if (
            !dialogRef.current?.open &&
            searchParams.has("photoId")
          ) {
            closePhoto();
          }
        }}
      >
        {selectedPhoto && (
          <>
            <div className="photo-dialog-header">
              <h2 id="photo-dialog-title">{selectedPhoto.title}</h2>

              <button
                className="undo-button"
                type="button"
                onClick={closePhoto}
              >
                Đóng
              </button>
            </div>

            <img
              className="photo-full"
              src={selectedPhoto.src}
              alt={selectedPhoto.title}
            />

            <p id="photo-dialog-description">
              {selectedPhoto.description}
            </p>
          </>
        )}
      </dialog>
    </main>
  );
}