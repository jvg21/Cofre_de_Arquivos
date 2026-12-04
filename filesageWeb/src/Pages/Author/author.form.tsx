import type { FormOperation } from "../../Data/Types/common.types";
import formStyle from "../../UI/Styles/form.module.css";
import type { AuthorEntity, AuthorPatchRequest, AuthorPostRequest } from "../../Data/Types/Entities/author.entity";
import { useNotification } from "../../Data/Context/notification.context";
import { AuthorDatastore } from "../../Data/Api/author.datastore";
import { useModal } from "../../Data/Context/modal.context";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm } from "react-hook-form";
import { useEffect } from "react";
import type { RequestReturn } from "../../Data/Types/RequestReturn";
import { urlSchema } from "../Url/url.form";

interface AuthorFormProps {
    formOperation: FormOperation,
    initialFormData?: Partial<AuthorEntity>
}


const formAuthorSchema = (isUpdate: boolean) =>
    z.object({
        id: isUpdate ? z.number({ error: "Id inválido" }).int().positive("Id inválido")
            : z.number().int().optional().nullable(),
        name: z.string().trim().min(3, "Type deve ter pelo menos 3 caracteres"),
        urls: z.array(urlSchema).optional(),
        isActive: isUpdate ? z.boolean() : z.boolean().optional().nullable(),
    });

type FormAuthorSchema = z.infer<ReturnType<typeof formAuthorSchema>>;


export const AuthorForm = ({ formOperation, initialFormData }: AuthorFormProps) => {
    const { closeModal } = useModal();
    const { showNotification } = useNotification();
    const authorDatastore = new AuthorDatastore();

    const isUpdate = formOperation === "upd";

    const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormAuthorSchema>({
        resolver: zodResolver(formAuthorSchema(isUpdate)),
        defaultValues: {
            id: initialFormData?.archiveId,
            name: initialFormData?.name ?? "",
            urls: initialFormData?.urls ?? [],
            isActive: initialFormData?.isActive ?? true,
        }
    });

    const { fields, append, remove } = useFieldArray({ control, name: "urls", keyName: "fieldKey" });

    useEffect(() => {
        reset();
    }, [initialFormData, formOperation, reset]);

    // const [formData, setData] = useState<Partial<AuthorEntity>>(initialFormData ?? reset())
    // const [urls, setUrls] = useState<UrlEntity[]>(formData.urls || [])
    // const [urlInput, setInput] = useState<Partial<UrlEntity>>({})




    // function handleAddUrl() {
    //     const content = urlInput.content?.trim();
    //     if (!content) return;

    //     setUrls((prev) => [...prev, { ...urlInput, content } as UrlEntity]);
    //     setInput({});
    // }

    // function handleRemoveUrl(removeIndex: number,) {
    //     setUrls((prev) => prev.filter((_, urlIndex) => urlIndex !== removeIndex));
    // }

    async function handleInsert(data: FormAuthorSchema) {
        const requestBody: AuthorPostRequest = {
            name: data.name,
            urls: data.urls?.map(({ name, content }) => ({ name, content })),
            tagsLink: [],
        };
        return await authorDatastore.postAuthor([requestBody]);
    }

    async function handleUpdate(data: FormAuthorSchema) {
        const id = data.id ?? initialFormData?.archiveId;
        console.log(id)
        if (id === undefined) return;

        const requestBody: AuthorPatchRequest = {
            id,
            name: data.name,
            tagsLink: [],
            tagsUnlink: [],
            urlsInsert: [],
            urlsRemove: [],
            isActive: data.isActive ?? initialFormData?.isActive ?? true,
        };

        return await authorDatastore.patchAuthor([requestBody]);
    }

    async function handleFormSubmit(data: FormAuthorSchema) {
        let request: RequestReturn | undefined;
        switch (formOperation) {
            case "ins":
                request = await handleInsert(data);
                break;

            case "upd":
                request = await handleUpdate(data);
                break;
        }
        if (request) {
            showNotification(request.message, request.error ? "failure" : "success");
            if (!request.error) {
                reset();
                closeModal();
            }
        } else {
            showNotification("Unknown Error", "failure");
        }
    }


    return (
        <div className={formStyle.wrapper}>
            <form className={formStyle.form} onSubmit={handleSubmit(handleFormSubmit)}>
                {isUpdate && (
                    <>
                        <label>Id: </label>
                        <input type="number" readOnly {...register("id", { valueAsNumber: true })} disabled />
                        {errors.id && <span>{errors.id.message}</span>}
                    </>
                )}

                <label>Name: </label>
                <input type="text" placeholder="name" {...register("name")} />
                {errors.name && <span>{errors.name.message}</span>}

                <label>Urls: </label>
                <button type="button" onClick={() => append({ name: "", content: "" })}>
                    + Adicionar URL
                </button>

                {fields.map((field, index) => (
                    <div key={field.fieldKey} className={formStyle.inputRow}>
                        <input
                            type="text"
                            placeholder="name"
                            {...register(`urls.${index}.name`)}
                        />
                        <input
                            type="text"
                            placeholder="content"
                            {...register(`urls.${index}.content`)}
                        />
                        <button type="button" onClick={() => remove(index)}>x</button>
                        {errors.urls?.[index]?.content && (
                            <span>{errors.urls[index]?.content?.message}</span>
                        )}
                    </div>
                ))}

                {isUpdate && (
                    <>
                        <label >Ativo: </label>
                        <input type="checkbox" {...register("isActive")} />
                        {errors.isActive && <span>{errors.isActive.message}</span>}
                    </>
                )}

                <button type="submit" disabled={isSubmitting}>Enviar</button>
            </form>
        </div>
    )
};
{/* <label>Urls: </label>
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
        {
            urls.map((url, index) => (
                <li key={index}>{url.id}-{url.name}-{url.content}
                    <button type="button" onClick={() => handleRemoveUrl(index)}>
                        x
                    </button>
                </li>
            ))
        }
    </ul>
</div> */}