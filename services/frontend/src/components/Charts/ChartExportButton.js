import React, { useState } from 'react'
import { makeStyles } from '@material-ui/styles'
import { IconButton, Tooltip } from '@material-ui/core'
import { GetApp as GetAppIcon } from '@material-ui/icons'
import { exportNodeAsPng } from '../../utils/exportImage'

const useStyles = makeStyles(theme => ({
    exportButton: {
        color: theme.palette.grey[400],
        transition: 'color 250ms',
        '&:hover': {
            color: theme.palette.primary.main,
        },
    },
}))

// Reusable chart-image (PNG) export affordance (CTMD-190). Drop it into any chart's
// header/action area and point `targetRef` at the node to rasterize (the chart's Card
// or its content). The button and its own wrapper carry data-export-ignore so they are
// skipped by the capture; mark the chart's other interactive controls (toolbars, menus)
// the same way so they don't bleed into the image. Used by the shared Widget and by the
// standalone Card-based chart views, so adding export to a new chart stays a 2-line change.
export const ChartExportButton = ({ targetRef, filename = 'chart', tooltip = 'Export image (PNG)', className }) => {
    const [exporting, setExporting] = useState(false)
    const classes = useStyles()

    const handleExport = async () => {
        setExporting(true)
        try {
            await exportNodeAsPng(targetRef && targetRef.current, filename)
        } catch (error) {
            console.error('Chart export failed:', error)
        } finally {
            setExporting(false)
        }
    }

    return (
        <Tooltip title={ tooltip }>
            <span data-export-ignore="true">
                <IconButton
                    aria-label="Export image"
                    data-export-ignore="true"
                    className={ className || classes.exportButton }
                    onClick={ handleExport }
                    disabled={ exporting }
                >
                    <GetAppIcon />
                </IconButton>
            </span>
        </Tooltip>
    )
}
