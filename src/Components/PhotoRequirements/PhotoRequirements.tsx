import { photoRequirements } from "../../utils/photos";

export const PhotoRequirements = ({ id, maxPhotos }: { id: string; maxPhotos: number }) => (
  <ul className="file-input-hint file-requirements" id={id}>
    {photoRequirements(maxPhotos).map(({ label, detail }) => (
      <li key={label}>
        <strong>{label}:</strong> {detail}
      </li>
    ))}
  </ul>
);
