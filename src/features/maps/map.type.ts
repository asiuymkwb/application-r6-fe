export type Map = {
  id: number;
  name: string;
  img?: string | null;
};

export type ServerMap = {
  id: number;
  name: string;
  img?: string | null;
};

export function serverMapToMap(input: ServerMap): Map {
  return {
    id: input.id,
    name: input.name,
    img: input.img ?? null,
  };
}
