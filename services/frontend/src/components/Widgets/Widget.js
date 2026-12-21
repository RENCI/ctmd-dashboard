import React, { Fragment, useState, useRef } from 'react'
import { makeStyles } from '@material-ui/styles'
import { Card, CardHeader, CardActions, IconButton, CardContent, Dialog, DialogTitle, DialogContent } from '@material-ui/core'
import { Info as InfoIcon } from '@material-ui/icons'
import { Paragraph } from '../Typography'
import { ChartExportButton } from '../Charts/ChartExportButton'

const useStyles = makeStyles(theme => ({
    cardActions: {
        display: 'flex',
        justifyContent: 'space-between',
    },
    infoButton: {
        color: theme.palette.grey[300],
        transition: 'color 250ms',
        '&:hover': {
            color: theme.palette.grey[700],
        }
    },
    exportButton: {
        color: theme.palette.grey[400],
        transition: 'color 250ms',
        '&:hover': {
            color: theme.palette.primary.main,
        }
    },
    dialogContent: {
        marginBottom: theme.spacing(4),
    }
}))

// `exportFilename` opts a widget into chart-image export (CTMD-190): a download
// button in the header saves the whole card (title + chart) as a high-res PNG.
export const Widget = props => {
    const { title, subtitle, action, info, footer, exportFilename, children } = props
    const [infoOpen, setInfoOpen] = useState(false)
    const cardRef = useRef(null)
    const classes = useStyles()

    const handleClickOpen = () => setInfoOpen(true)
    const handleClose = () => setInfoOpen(false)

    const exportButton = exportFilename
        ? <ChartExportButton targetRef={ cardRef } filename={ exportFilename } className={ classes.exportButton } />
        : null

    // The whole card is rasterized on export, so the header's interactive controls are
    // wrapped in data-export-ignore to keep them out of the image (the export button too).
    const headerAction = (action || exportButton)
        ? <Fragment>{ action ? <span data-export-ignore="true">{ action }</span> : null }{ exportButton }</Fragment>
        : undefined

    return (
        <Fragment>
            <Card style={{ height: '100%' }} ref={ cardRef }>
                <CardHeader
                    title={ title }
                    subheader={ subtitle }
                    action={ headerAction }
                    footer={ footer }
                />
                <CardContent>
                    { children }
                </CardContent>
                {
                    info || footer
                    ? (
                        <CardActions className={ classes.cardActions }>
                            <div>{ footer }</div>
                            {
                                info ? (
                                    <IconButton
                                        aria-label="Information"
                                        data-export-ignore="true"
                                        className={ classes.infoButton }
                                        onClick={ handleClickOpen }
                                    >
                                        <InfoIcon />
                                    </IconButton>
                                ) : null
                            }
                        </CardActions>
                    ) : null
                }
            </Card>
            {
                info
                ? (
                    <Dialog open={ infoOpen } onClose={ handleClose } aria-labelledby="information-dialog">
                        <DialogTitle id="information-dialog">Information</DialogTitle>
                        <DialogContent className={ classes.dialogContent }>
                            <Paragraph>
                                { info }
                            </Paragraph>
                        </DialogContent>
                    </Dialog>
                ) : null
            }
        </Fragment>
    )
}
