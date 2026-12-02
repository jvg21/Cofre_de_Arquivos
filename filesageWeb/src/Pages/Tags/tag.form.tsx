import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import z from "zod";
import { useNotification } from "../../Data/Context/notification.context";
import { useModal } from "../../Data/Context/modal.context";
import type { TagEntity } from "../../Data/Types/Entities/tag.entity";
import type { FormOperation } from "../../Data/Types/common.types";
import formStyle from "../../UI/Styles/form.module.css";
import type { RequestReturn } from "../../Data/Types/RequestReturn";
import { TagDatastore } from "../../Data/Api/tag.datastore";

const formTagSchema = (isUpdate: boolean) =>
    z.object({
        id: isUpdate ? z.number({ error: "Id inválido" }).int().positive("Id inválido")
            : z.number().int().optional().nullable(),
        type: z.string().trim().min(3, "Type deve ter pelo menos 3 caracteres"),
        content: z.string().trim().min(3, "Content é obrigatório"),
        isActive: isUpdate ? z.boolean() : z.boolean().optional().nullable(),
    });

type FormTagSchema = z.infer<ReturnType<typeof formTagSchema>>;

interface TagFormProps {
    formOperation: FormOperation,
    initialFormData?: Partial<TagEntity>
}

export const TagForm = ({ formOperation, initialFormData }: TagFormProps) => {
    const { showNotification } = useNotification();
    const { closeModal } = useModal();
    const tagDatastore = new TagDatastore();

    const isUpdate = formOperation === "upd";

    const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormTagSchema>({
        resolver: zodResolver(formTagSchema(isUpdate)),
        defaultValues: {
            id: initialFormData?.id,
            type: initialFormData?.type ?? "",
            content: initialFormData?.content ?? "",
            isActive: initialFormData?.isActive ?? true,
        }
    });


    useEffect(() => {
        reset();
    }, [initialFormData, formOperation, reset]);

    async function handleInsert(data: FormTagSchema) {
        const requestBody: Partial<TagEntity> = {
            content: data.content,
            type: data.type
        };

        return await tagDatastore.postTag([requestBody]);
    }

    async function handleUpdate(data: FormTagSchema) {
        const id = data.id ?? initialFormData?.id;
        if (id === undefined) return;

        const requestBody: TagEntity = {
            id,
            content: data.content,
            type: data.type,
            isActive: data.isActive ?? initialFormData?.isActive ?? true,
        };

        return await tagDatastore.patchTag([requestBody]);
    }

    async function handleFormSubmit(data: FormTagSchema) {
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

                <label>Content: </label>
                <input type="text" placeholder="content" {...register("content")} />
                {errors.content && <span>{errors.content.message}</span>}

                <label >Type: </label>
                <input type="text" placeholder="type" {...register("type")} />
                {errors.type && <span>{errors.type.message}</span>}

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
    );
};
