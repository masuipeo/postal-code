import { ActionPanel, Action, List, LaunchProps } from "@raycast/api";
import { useFetch } from "@raycast/utils";

export default function Command(props: LaunchProps) {
  const code = props.arguments.code.replace("-", "").trim();
  const { data, isLoading } = useFetch(
    "https://jp-postal-code-api.ttskch.com/api/v1/" + code + ".json",
    {
      headers: { "Content-Type": "application/json" },
      parseResponse: parseFetchResponse,
    },
  );

  return (
    <List
      isLoading={isLoading}
      throttle
    >
      {data?.map((item) => (
        <List.Item
          key={item.prefecture + item.address1 + item.address2 + item.address3 + item.address4}
          title={item.prefecture + item.address1 + item.address2 + item.address3 + item.address4}
          actions={
            <ActionPanel>
              <Action.CopyToClipboard content={item.prefecture + item.address1 + item.address2 + item.address3 + item.address4} />
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}

/** Parse the response from the fetch query into something we can display */
async function parseFetchResponse(response: Response) {
  const json = (await response.json()) as
    | {
        addresses: {
          ja: {
            prefecture: string;
            address1: string;
            address2: string;
            address3: string;
            address4: string;
          };
        }[];
      }
    | { code: string; message: string };

  if (!response.ok || "message" in json) {
    throw new Error("message" in json ? json.message : response.statusText);
  }

  return json.addresses.map((result) => {
    return {
      prefecture: result.ja.prefecture,
      address1: result.ja.address1,
      address2: result.ja.address2,
      address3: result.ja.address3,
      address4: result.ja.address4,
    } as SearchResult;
  });
}

interface SearchResult {
  prefecture: string;
  address1: string;
  address2: string;
  address3: string;
  address4: string;
}
