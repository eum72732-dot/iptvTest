export interface Channel {
  name: string;
  url: string;
  logo?: string;
  group?: string;
}

export interface PlaylistData {
  header: {
    attrs: Record<string, string>;
    raw: string;
  };
  items: Channel[];
}
