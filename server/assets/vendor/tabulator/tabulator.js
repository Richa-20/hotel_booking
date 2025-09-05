const dataTableAPI = document.querySelector('#dataTableAPI')
const pdfbtn = document.getElementById("download-pdf")
const xlsxbtn = document.getElementById("download-xlsx")
const csvbtn = document.getElementById("download-csv")
const select = document.querySelector('#hide-column-select')

const filterOptions = { // Tabulator Filter Options
    search: {
        sorter: 'string',
        headerFilter: 'input',
        headerFilterPlaceholder: 'Search'
    },
    boolean: {
        sorter: "boolean",
        editorParams: { values: [{ label: "Active", value: true }, { label: "InActive", value: false }] },
        headerFilter: "list",
        headerFilterParams: { values: { "": "All", "true": "Active", "false": "InActive" } }
    },
    valueFilter: {
        sorter: "string",
        editor: "input",
        headerFilter: "list",
        editable: false,
        headerFilterParams: { valuesLookup: true, clearable: true }
    },
    dob: {
        sorter: 'date',
        headerFilter: 'input',
        headerFilterPlaceholder: 'Search'
    },
    minmax: {
        sorter: "number",
        headerFilter: minMaxFilterEditor,
        headerFilterFunc: minMaxFilterFunction,
        headerFilterLiveFilter: false
    },
    number: {
        editor: "star",
        width: 100,
        headerFilter: "number",
        headerFilterPlaceholder: "at least...",
        headerFilterFunc: ">="
    },
    default: {
        headerFilter: 'input',
        sorter: 'string',
        headerFilterPlaceholder: 'Search'
    },
   
}

const columnsOptions = { // Tabulator Column Options
    'S.No': (cell) => {
        const rowIndex = cell.getRow().getPosition();
        const page = cell.getTable().getPage();           // current page
        const pageSize = cell.getTable().getPageSize();   // page size    
        return (page - 1) * pageSize + rowIndex;
    },
    
    status: (cell) => {
        const { _id, status } = cell.getRow().getData();
        const isPublished = status === "true"; 
        return `<span class="${isPublished ? 'text-success' : 'text-danger'}">
        ${isPublished ? 'Publish' : ' Draft'}
        </span>`;
        
    },
    actions: (cell) => {
        const { _id} = cell.getRow().getData()
        const { view, edit, del } = cell.getColumn().getDefinition()
        const buttons = document.createElement('div')
        buttons.className = 'd-flex flex-wrap gap-3';
        // console.log(bookLength);
        

        if (view) {
            buttons.insertAdjacentHTML('beforeend', `<a href='${window.location.pathname}/view/${_id}' class="btn btn-primary btn-sm mr-2 mb-2">
                <i class="fa-solid fa-eye" ></i>view
                </a>`)
        }
        
       
        if (edit) {
            buttons.insertAdjacentHTML('beforeend', `<a href='${window.location.pathname}/edit/${_id}' class="btn btn-success btn-sm mr-2 mb-2">
                <i class="fa-solid fa-edit" ></i>
                </a>`)
        }
        
        if (del) {
            buttons.insertAdjacentHTML('beforeend', `<a href='${window.location.pathname}/delete/${_id}' class="btn btn-danger btn-sm mr-2 mb-2"
                 onclick="return confirm('Are you sure you want to delete this?')">
                <i class="fa-solid fa-delete" ></i>
                </a>`)
        }
        
        return buttons;
    },
    
    default: (cell) => `<span style="font-size: 18px;font-weight: semi-bold; color: #333;">${cell.getValue()}</span>`,
}

const capitalizeFirstLetter = (string) => {
    return string.charAt(0).toUpperCase() + string.slice(1);
}

let table = null;
const initializeTabulator = async () => {
    try {
        return new Promise(async (resolve) => {
            table = new Tabulator("#tabulator", {
                layout: "fitColumns",        // fit columns to width of table
                addRowPos: "top",           // when adding a new row, add it to the top of the table
                history: true,             // allow undo and redo actions on the table
                printAsHtml: true,
                ajaxURL: dataTableAPI?.value.trim() || '',
                pagination: true,
                paginationMode: "remote",
                paginationSize: 10,
                paginationSizeSelector: [5, 10, 15, 20, 50, 80],
                paginationCounter: "rows", //display count of paginated rows in footer
                movableColumns: true,      //allow column order to be changed
                initialSort: [{ column: "name", dir: "asc" }], //set the initial sort order of the data
                paginationDataSent: { page: "page", size: "size" },
                paginationDataReceived: { last_page: "last_page", data: "data" },
                ajaxResponse: function (url, params, response) {
                    if (response.data.length === 0) {
                        select && select.remove()
                        csvbtn && csvbtn.remove()
                        csvbtn && xlsxbtn.remove()
                        pdfbtn && pdfbtn.remove()
                        this.destroy() // Clear existing table data if any
                        return [] // Return empty array to Tabulator
                    }
                    select && response.columns?.map(col => select.append(new Option(col.col.replace(/_/g, ' '), col.col)))
                    const columns = response.columns.map(column => {
                        return {
                            title: capitalizeFirstLetter(column.col.replace(/_/g, ' ')),
                            field: column.col,
                            formatter: columnsOptions[column.col] || columnsOptions.default,
                            hozAlign: "left",
                            vertAlign: "middle",
                            ...column.actions,
                            ...columnsOptions[column.col],
                            ...filterOptions[column.filter],
                            ...(!column.filter && ''),
                            ...column.maxWidth && { maxWidth: column.maxWidth },
                        }
                    })
                    this.setColumns(columns) // ✅ Set columns after data arrives
                    //  const totalCount = response.totalDocs ?? response.data.length;
                    //   document.getElementById("row-count").innerText = 
                    // `Showing ${response.data.length} of ${totalCount} records`;
                    return response
                },
                tableBuilt: () => { resolve() }
            })
        })
    } catch (error) {
        console.error(error)
    }
}

if (select) select.addEventListener("change", function () {
    const field = this.value;
    const column = table.getColumn(field)    
    const visible = column.isVisible()
    if (field) {
        visible ? column.hide() : column.show()
        this.selectedIndex = 0; // reset select after toggle
    }
})

//trigger download of data.csv file
if (csvbtn) csvbtn.addEventListener("click", function () {
    const csvName = document.querySelector('title').innerHTML.trim();
    table.download("csv", `${csvName}.csv`);
})

//trigger download of data.pdf file
if (pdfbtn) pdfbtn.addEventListener("click", function () {
    const pdfName = document.querySelector('title').innerHTML.trim();
    table.download("pdf", `${pdfName}.pdf`, {
        orientation: "portrait", //set page orientation to portrait
    })
})
// trigger download of data.xlsx file
if (xlsxbtn) xlsxbtn.addEventListener("click", () => {
    const xlsxName = document.querySelector('title').innerHTML.trim();
    table.download("xlsx", `${xlsxName}.xlsx`, { sheetName: `${xlsxName}` });
})


// Tabulator minMax Filters
function minMaxFilterEditor(cell, onRendered, success, cancel, editorParams) {
    var end;
    var container = document.createElement("span")

    //create and style inputs
    var start = document.createElement("input")
    start.setAttribute("type", "number")
    start.setAttribute("placeholder", "Min")
    start.setAttribute("min", 0)
    start.setAttribute("max", 100)
    start.style.padding = "4px";
    start.style.width = "50%";
    start.style.boxSizing = "border-box";
    start.value = cell.getValue()

    function buildValues() {
        success({
            start: start.value,
            end: end.value,
        })
    }

    function keypress(e) {
        if (e.keyCode == 13) buildValues()
        if (e.keyCode == 27) cancel()
    }

    end = start.cloneNode()
    end.setAttribute("placeholder", "Max")

    start.addEventListener("change", buildValues)
    start.addEventListener("blur", buildValues)
    start.addEventListener("keydown", keypress)

    end.addEventListener("change", buildValues)
    end.addEventListener("blur", buildValues)
    end.addEventListener("keydown", keypress)

    container.appendChild(start)
    container.appendChild(end)

    return container;
}

function minMaxFilterFunction(headerValue, rowValue, rowData, filterParams) {
    //headerValue - the value of the header filter element
    //rowValue - the value of the column in this row
    //rowData - the data for the row being filtered
    //filterParams - params object passed to the headerFilterFuncParams property
    if (rowValue) {
        if (headerValue.start != "") {
            if (headerValue.end != "") {
                return rowValue >= headerValue.start && rowValue <= headerValue.end;
            } else {
                return rowValue >= headerValue.start;
            }
        } else {
            if (headerValue.end != "") {
                return rowValue <= headerValue.end;
            }
        }
    }
    return true //must return a boolean, true if it passes the filter.
}

initializeTabulator()