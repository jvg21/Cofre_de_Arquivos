import { useState, type FormEvent } from "react";
import type { FormOperation } from "../../Data/Types/common.types";
import formStyle from "../../UI/Styles/form.module.css";
import { useNotification } from "../../Data/Context/notification.context";
import { BookDatastore } from "../../Data/Api/book.datastore";
import { useModal } from "../../Data/Context/modal.context";
import type { UrlEntity } from "../../Data/Types/Entities/url.entity";
import type { BookEntity, BookPatchRequest, BookPostRequest } from "../../Data/Types/Entities/book.entity";
import type { RequestReturn } from "../../Data/Types/RequestReturn";

interface BookFormProps {
    formOperation: FormOperation,
    initialFormData?: Partial<BookEntity>
}

export const BookForm = ({ formOperation, initialFormData }: BookFormProps) => {
    const { showNotification } = useNotification();
    const { closeModal } = useModal();
    const bookDatastore = new BookDatastore();

    const [formData, setData] = useState<Partial<BookEntity>>(initialFormData ?? reset())
    const [urls, setUrls] = useState<UrlEntity[]>(formData.urls || [])
    const [urlInput, setInput] = useState<Partial<UrlEntity>>({})


    function reset(): Partial<BookEntity> {
        return ({ title: "", urls: [], tags: [] })
    }

    function handleAddUrl() {
        const content = urlInput.content?.trim();
        if (!content) return;

        setUrls((prev) => [...prev, { ...urlInput, content } as UrlEntity]);
        setInput({});
    }

    function handleRemoveUrl(removeIndex: number,) {
        setUrls((prev) => prev.filter((_, urlIndex) => urlIndex !== removeIndex));
    }

    async function handleInsert() {
        if (!formData.title) return;

        const urlInput = urls
        const requestBody: BookPostRequest = {
            title: formData.title,
            summary: formData.summary,
            notes: formData.notes,
            lastUpdate: formData.lastUpdate,
            readingStatus: formData.readingStatus || 0,
            writingStatus: formData.writingStatus,
            words: formData.words,
            currentChapter: formData.currentChapter,
            published: formData.published,
            rating: formData.rating,
            totalChapters: formData.totalChapters,
            urls: urlInput,
            tagsLink: []
        }
        return await bookDatastore.postBook([requestBody]);
    }

    async function handleUpdate() {
        if (!formData.title || !formData.archiveId) return;
        const urlInput = urls

        const urlsInsert = urlInput.filter((url) => !url.id);
        const urlsRemove = formData.urls?.
            filter((url) => url.id && initialFormData?.urls?.find((initalUlr) => initalUlr.id === url.id))
            || [];

        const requestBody: BookPatchRequest = {
            id: formData.archiveId,
            title: formData.title,
            summary: formData.summary,
            notes: formData.notes,
            lastUpdate: formData.lastUpdate,
            readingStatus: formData.readingStatus,
            writingStatus: formData.writingStatus,
            words: formData.words,
            currentChapter: formData.currentChapter,
            totalChapters: formData.totalChapters,
            published: formData.published,
            rating: formData.rating,
            urlsInsert,
            urlsRemove: urlsRemove.map((url) => url.id).filter((id): id is number => id !== undefined),
            tagsLink: [],
            tagsUnlink: [],
            isActive: formData.isActive
        }

        return await bookDatastore.patchBook([requestBody]);
    }

    // async function handleDelete() { }

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        var request: RequestReturn | undefined;
        switch (formOperation) {
            case "ins":
                request = await handleInsert()
                break;

            case "upd":
                request = await handleUpdate()
                break;

            // case "del":
            //     request = await handleDelete()
            //     break;

        }
        if (request) {
            showNotification(request.message, request.error ? 'failure' : 'success')
            if (!request?.error) {
                setData(reset());
                closeModal();
            }
        } else {
            showNotification("Unknown Error", 'failure')
        }
    }

    return (
        <div className={formStyle.wrapper}>
            <form className={formStyle.form} onSubmit={handleSubmit}>

                <label htmlFor="archiveId">Id: </label>
                <input id="archiveId" type="text" value={formData.archiveId || ""} disabled />

                <label htmlFor="title">Title: </label>
                <input id="title" type="text" placeholder="title" value={formData.title || ""}
                    onChange={(e) => setData((prev) => ({ ...prev, title: e.target.value }))}
                />
                <label htmlFor="summary">Summary: </label>
                <input id="summary" type="textarea" placeholder="summary" value={formData.summary || ""}
                    onChange={(e) => setData((prev) => ({ ...prev, summary: e.target.value }))}
                />

                <label htmlFor="words">Words: </label>
                <input id="words" type="number" placeholder="words" value={formData.words || ""}
                    onChange={(e) => {
                        const value = Number(e.target.value) >= 0 ? Number(e.target.value) : 0;
                        setData((prev) => ({ ...prev, words: value }))
                    }}
                />

                <label htmlFor="current">Chapters  </label>
                <div className={formStyle.inputRow}>

                    <label htmlFor="current">Current:</label>
                    <input id="current" type="number" placeholder="current chapter" value={formData.currentChapter || ""}
                        onChange={(e) => {
                            const value = Number(e.target.value) >= 0 ? Number(e.target.value) : 0;
                            setData((prev) => ({ ...prev, currentChapter: value }))
                        }}
                    />
                    <label htmlFor="totalChapters">Total</label>
                    <input id="totalChapters" type="number" placeholder="total chapters" value={formData.totalChapters || ""}
                        onChange={(e) => {
                            const value = Number(e.target.value) >= 0 ? Number(e.target.value) : 0;
                            setData((prev) => ({ ...prev, totalChapters: value }))
                        }}
                    />
                </div>

                <label htmlFor="rating">Rating: </label>
                <input id="rating" type="number" placeholder="rating" value={formData.rating || ""}
                    onChange={(e) => {
                        const value = Number(e.target.value) >= 10 ? 10 :
                            Number(e.target.value) <= 0 ? 0 : Number(e.target.value);

                        setData((prev) => ({ ...prev, rating: value }))
                    }}
                />

                <label htmlFor="rating">Reading Status: </label>
                <input id="readingStatus" type="number" placeholder="reading status" value={formData.readingStatus || ""}
                    onChange={(e) => {
                        const value = Number(e.target.value) >= 7 ? 7 :
                            Number(e.target.value) <= 0 ? 0 : Number(e.target.value);

                        setData((prev) => ({ ...prev, readingStatus: value }))
                    }}
                />
                <label htmlFor="rating">Writing Status: </label>
                <input id="writingStatus" type="number" placeholder="writing status" value={formData.writingStatus || ""}
                    onChange={(e) => {
                        const value = Number(e.target.value) >= 3 ? 3 :
                            Number(e.target.value) <= 0 ? 0 : Number(e.target.value);

                        setData((prev) => ({ ...prev, writingStatus: value }))
                    }}
                />



                <div className={formStyle.inputRow}>
                    <label htmlFor="published">Published: </label>
                    <input type="date" id="published" value={formData.published}
                        onChange={(e) => {
                            setData((prev) => ({ ...prev, published: e.target.value }))
                        }}
                    />

                    <label htmlFor="lastUpdate">Last Update: </label>
                    <input type="date" id="lastUpdate" value={formData.lastUpdate}
                        onChange={(e) => {
                            setData((prev) => ({ ...prev, lastUpdate: e.target.value }))
                        }}
                    />
                </div>
                <label>Urls: </label>
                <div className={formStyle.inputRow}>
                    <input id="urlname" type="text" placeholder="name" value={urlInput.name || ""}
                        onChange={(e) => setInput((prev) => ({ ...prev, name: e.target.value }))}
                    />

                    <input id="urlcontent" type="text" placeholder="content" value={urlInput.content || ""}
                        onChange={(e) => setInput((prev) => ({ ...prev, content: e.target.value }))}
                    />
                    <button type="button" onClick={() => { handleAddUrl(); setInput(reset()) }}>+</button>
                </div>

                <div>
                    <ul>
                        {urls.map((url, index) => (
                            <li key={index}>{url.id}-{url.name}-{url.content}
                                <button type="button" onClick={() => handleRemoveUrl(index)}> x </button>
                            </li>
                        ))}
                    </ul>
                </div>

                <button type="submit">Enviar</button>
            </form>
        </div>
    )
};