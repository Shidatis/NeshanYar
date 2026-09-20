export const SendApi = {} as const;

type GetApiItem<TKey extends string = string> = {
  url: string | ((id: number | string) => string);
  key: readonly TKey[] | ((id: number | string) => readonly TKey[]);
};

export const GetApi = {} as const satisfies Record<string, GetApiItem>;
