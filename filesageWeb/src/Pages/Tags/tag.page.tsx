import { useEffect, useState } from "react"
import { Table, type TableActions } from "../../UI/Components/Table/Table"
import { TAG_COLUMNS } from "./tag.columns"
import type { TagEntity } from "../../Data/Types/Entities/tag.entity"
import { TagDatastore } from "../../Data/Api/tag.datastore"
import { TagForm } from "./tag.form"
import { useModal } from "../../Data/Context/modal.context"

export const TagPage = () => {
    const { setModal, isOpen } = useModal();

    const tagDatastore = new TagDatastore();
    const [tableData, setTableData] = useState<TagEntity[]>([]);
    const [tagRequestLoading, setTagLoading] = useState(false)

    useEffect(() => {
        const loadTags = async () => {
            const request = await tagDatastore.getTag();
            if (!request.error) setTableData(request.data);
        };

        void loadTags();
    }, [isOpen])

    const TABLE_ACTIONS: TableActions<TagEntity>[] = [
        { key: "update", label: "Update", action: (row) => setModal(<TagForm formOperation="upd" initialFormData={row} />, "md") }
    ]

    return (
        <div>
            <button onClick={() => setModal(<TagForm formOperation="ins" />, "md")}>New Tag</button>
            <Table
                data={tableData}
                loading={tagRequestLoading}
                tableColumns={TAG_COLUMNS}
                tableActions={TABLE_ACTIONS}
                keyExtractor={(value) => value.id}
            />
        </div>
    )
}