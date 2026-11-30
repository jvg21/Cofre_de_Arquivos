import { useEffect, useState } from "react";
import { BookDatastore } from "../../Data/Api/book.datastore";
import type { BookEntity } from "../../Data/Types/Entities/book.entity";
import { Table, type TableActions } from "../../UI/Components/Table/Table";
import { BOOK_COLUMNS } from "./book.columns";
import { BookForm } from "./book.form";
import { useModal } from "../../Data/Context/modal.context";
import { BookImport } from "./book.import.modal";

export const BookPage = () => {
    const { setModal, isOpen } = useModal();
    const bookDatastore = new BookDatastore();

    const [tableData, setTableData] = useState<BookEntity[]>([]);
    const [bookRequestLoading, setBookLoading] = useState(false)

    useEffect(() => {
        setBookLoading(true);
        const loadBooks = async () => {
            const request = await bookDatastore.getBook();
            if (!request.error) { setTableData(bookDatastore.castRequestBookToEntity(request.data)); }
        }
        void loadBooks();
        setBookLoading(false);
    }, [isOpen])

    const TABLE_ACTIONS: TableActions<BookEntity>[] = [
        { key: "update", label: "Update", action: (row) => setModal(<BookForm formOperation="upd" initialFormData={row} />, "md") }
    ]

    return (
        <>
            <button onClick={() => setModal(<BookForm formOperation="ins" />, "md")}>New Book</button>
            <button onClick={() => setModal(<BookImport/>, "md")}>Import Books</button>
            <Table
                data={tableData}
                tableColumns={BOOK_COLUMNS}
                loading={bookRequestLoading}
                tableActions={TABLE_ACTIONS}
                keyExtractor={(value) => value.archiveId}
            />
        </>
    )
}