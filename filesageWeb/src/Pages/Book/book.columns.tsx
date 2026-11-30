import type { BookEntity } from "../../Data/Types/Entities/book.entity";
import type { UrlEntity } from "../../Data/Types/Entities/url.entity";
import type { TableColumn } from "../../UI/Components/Table/Table";

export const BOOK_COLUMNS: TableColumn<BookEntity>[] = [
    { key: "archiveId", label: "Id" },
    { key: "title", label: "Title" },
    {
        key: "summary", label: "Summary",
        render: (value) => {
            return (
                <span title={value?.toString()}>
                    {value?.toString().slice(0, 20)}
                </span>
            )
        }
    },
    {
        key: "rating", label: "Rating", render: (value) => value ? `${value} / 10` : "-"
    },
    { key: "words", label: "Words" },
    {
        key: "currentChapter", label: "Current/Total Chapters",
        render: (value, row) => `${value ?? "-"} / ${row.totalChapters && row.totalChapters !== 0 ? row.totalChapters : "-"}`
    },
    { key: "writingStatus", label: "Writing" },
    { key: "readingStatus", label: "Reading" },
    {
        key: "urls", label: "Urls",
        render: (value) => {
            if (!Array.isArray(value)) return "-"
            return (
                <ul>
                    {
                        (value as UrlEntity[]).map((ulr) =>
                            <li>
                                <a href={ulr.content} target="_blank">
                                    {ulr.name ?? ulr.content.slice(0, 15)}
                                </a>
                            </li>)
                    }
                </ul>
            )
        }
    },
    {
        key: "published", label: "Published/Updated",
        render: (value, row) => `${value ?? "-"} / ${row.lastUpdate ?? "-"}`
    },

] 